const modelRegistry = require('../config/modelRegistry');
const aiProviders = require('../config/aiProviders');
const retryRequest = require('../utils/retryRequest');
const logger = require('../utils/logger');
const CircuitBreaker = require('./circuitBreaker');

// Lazy-load providers
const providers = {
  tarqaai: require('./providers/tarqaai'),
  openrouter: require('./providers/openrouter'),
  openai: require('./providers/openai'),
  anthropic: require('./providers/anthropic')
};

// Initialize Circuit Breakers for each provider
const breakers = {
  tarqaai: new CircuitBreaker('tarqaai', 5, 30000),
  openrouter: new CircuitBreaker('openrouter', 5, 30000),
  openai: new CircuitBreaker('openai', 5, 30000),
  anthropic: new CircuitBreaker('anthropic', 5, 30000)
};

// In-memory Gateway Cache (for exact prompt repetition, TTL 15 seconds)
const gatewayCache = new Map();
const CACHE_TTL_MS = 15000;

// Gateway Metrics state
const metrics = {
  requests: 0,
  failures: 0,
  retries: 0,
  totalLatency: 0,
  tokenUsage: {
    prompt_tokens: 0,
    completion_tokens: 0,
    total_tokens: 0
  },
  providerUsage: {},
  modelUsage: {},
  lastSuccessTimestamp: null
};

// Helper: Prompt Sanitization
function sanitizeMessages(messages) {
  return messages.map((msg, i) => {
    let content = msg.content;
    if (typeof content === 'string') {
      content = content.trim();
      // Remove invalid ASCII control characters (keep standard tab, newline)
      content = content.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      // Enforce absolute maximum message length
      if (content.length > 80000) {
        content = content.substring(0, 80000) + '... [TRUNCATED FOR SIZE]';
      }
    }
    return {
      role: msg.role,
      content: content || ''
    };
  });
}

// Helper: Cache Key Creator
function getCacheKey(messages, modelId) {
  return `${modelId}-${JSON.stringify(messages)}`;
}

async function generateResponse(messages, modelId, options = {}, reqInfo = {}) {
  const startTime = Date.now();
  metrics.requests++;

  // 1. Validate model exists and is enabled
  const modelConfig = modelRegistry[modelId];
  if (!modelConfig) {
    const error = new Error(`Model '${modelId}' not found in registry.`);
    error.status = 400;
    error.code = 'INVALID_MODEL';
    throw error;
  }

  if (modelConfig.enabled === false) {
    const error = new Error(`Model '${modelId}' is currently disabled.`);
    error.status = 400;
    error.code = 'MODEL_DISABLED';
    throw error;
  }

  const providerName = modelConfig.provider;
  const provider = providers[providerName];
  const breaker = breakers[providerName];

  if (!provider || !breaker) {
    const error = new Error(`Provider '${providerName}' is not supported.`);
    error.status = 500;
    error.code = 'PROVIDER_NOT_IMPLEMENTED';
    throw error;
  }

  // 2. Prompt Sanitization
  const sanitizedMessages = sanitizeMessages(messages);

  // 3. Cache lookup (non-streaming only)
  const isStreaming = !!options.onChunk;
  const cacheKey = getCacheKey(sanitizedMessages, modelId);
  if (!isStreaming) {
    const cached = gatewayCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      logger.info(`Gateway cache hit for model '${modelId}'`, { requestId: reqInfo.requestId });
      return cached.data;
    }
  }

  // 4. Circuit Breaker validation
  if (!breaker.canRequest()) {
    const breakerError = new Error(`Provider circuit breaker open for '${providerName}'.`);
    breakerError.status = 503;
    
    // Auto fallback if configured
    if (modelConfig.fallbackModel && !options.isFallbackAttempt) {
      logger.info(`Circuit breaker OPEN for '${providerName}'. Executing fallback path: '${modelConfig.fallbackModel}'`, {
        requestId: reqInfo.requestId,
        modelId,
        fallbackModel: modelConfig.fallbackModel
      });
      return await generateResponse(messages, modelConfig.fallbackModel, { ...options, isFallbackAttempt: true }, reqInfo);
    }
    throw breakerError;
  }

  metrics.providerUsage[providerName] = (metrics.providerUsage[providerName] || 0) + 1;
  metrics.modelUsage[modelId] = (metrics.modelUsage[modelId] || 0) + 1;

  const maxRetries = aiProviders.gateway.maxRetries;
  const requestTimeout = aiProviders.gateway.requestTimeout;

  let responseData;

  try {
    // 5. Query provider service with retry handler
    responseData = await retryRequest(
      async () => {
        return await provider.generateChatCompletion(sanitizedMessages, modelId, {
          temperature: options.temperature || modelConfig.defaultTemperature || 0.7,
          maxTokens: options.maxTokens || modelConfig.maxTokens || 4096,
          timeout: requestTimeout,
          onChunk: options.onChunk
        });
      },
      maxRetries,
      500 // fast initial backoff delay
    );

    // Record success in Circuit Breaker
    breaker.recordSuccess();
    metrics.lastSuccessTimestamp = new Date().toISOString();

  } catch (error) {
    // Record failure in Circuit Breaker
    breaker.recordFailure();
    metrics.failures++;

    // Switch to Fallback Provider/Model if configured
    if (modelConfig.fallbackModel && !options.isFallbackAttempt) {
      logger.info(`Primary model '${modelId}' failed: ${error.message}. Routing to fallback: '${modelConfig.fallbackModel}'`, {
        requestId: reqInfo.requestId,
        modelId,
        fallbackModel: modelConfig.fallbackModel
      });
      return await generateResponse(messages, modelConfig.fallbackModel, { ...options, isFallbackAttempt: true }, reqInfo);
    }

    // Normalize final errors
    const status = error.status || 500;
    let errorCode = 'INTERNAL_ERROR';
    let errorMessage = error.message || 'An unexpected gateway error occurred.';

    if (status === 400) errorCode = 'VALIDATION_ERROR';
    else if (status === 401 || status === 403) errorCode = 'AUTHENTICATION_ERROR';
    else if (status === 404) errorCode = 'NOT_FOUND';
    else if (status === 429) {
      errorCode = 'RATE_LIMIT';
      errorMessage = 'The selected model is temporarily busy.';
    } else if (status === 408) {
      errorCode = 'TIMEOUT';
      errorMessage = 'Request timed out after 30 seconds.';
    } else if (status === 503) {
      errorCode = 'PROVIDER_UNAVAILABLE';
      errorMessage = 'The downstream provider is currently offline or overloaded.';
    }

    const normalizedError = {
      error: {
        code: errorCode,
        message: errorMessage
      }
    };

    const latency = Date.now() - startTime;
    logger.logGatewayRequest({
      provider: providerName,
      model: modelId,
      latency,
      status: 'error',
      tokens: null,
      requestId: reqInfo.requestId,
      ip: reqInfo.ip,
      userAgent: reqInfo.userAgent
    });

    const finalErr = new Error(errorMessage);
    finalErr.status = status;
    finalErr.normalizedError = normalizedError;
    throw finalErr;
  }

  // 6. Record metrics & return success
  const latency = Date.now() - startTime;
  metrics.totalLatency += latency;

  const usage = responseData.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
  metrics.tokenUsage.prompt_tokens += usage.prompt_tokens;
  metrics.tokenUsage.completion_tokens += usage.completion_tokens;
  metrics.tokenUsage.total_tokens += usage.total_tokens;

  logger.logGatewayRequest({
    provider: providerName,
    model: modelId,
    latency,
    status: 'success',
    tokens: usage,
    requestId: reqInfo.requestId,
    ip: reqInfo.ip,
    userAgent: reqInfo.userAgent
  });

  // Save non-streaming response to cache
  if (!isStreaming) {
    gatewayCache.set(cacheKey, {
      timestamp: Date.now(),
      data: responseData
    });
  }

  return responseData;
}

function getMetrics() {
  return {
    ...metrics,
    averageLatency: metrics.requests > 0 ? `${(metrics.totalLatency / metrics.requests).toFixed(2)}ms` : '0ms',
    circuitBreakerStates: Object.keys(breakers).reduce((acc, key) => {
      acc[key] = breakers[key].state;
      return acc;
    }, {})
  };
}

module.exports = {
  generateResponse,
  getMetrics
};
