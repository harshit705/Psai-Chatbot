const test = require('node:test');
const assert = require('node:assert');

// Import gateway components
const modelRegistry = require('./src/config/modelRegistry');
const normalizeResponse = require('./src/utils/normalizeResponse');
const validateModel = require('./src/middleware/validateModel');
const validateMessages = require('./src/middleware/validateMessages');
const retryRequest = require('./src/utils/retryRequest');
const aiGateway = require('./src/services/aiGateway');
const CircuitBreaker = require('./src/services/circuitBreaker');


// Mock response and request objects
function mockResponse() {
  const res = {
    status: function(code) {
      this.statusCode = code;
      return this;
    },
    json: function(data) {
      this.jsonData = data;
      return this;
    }
  };
  return res;
}

test('Unit Tests - Model Registry', (t) => {
  assert.ok(modelRegistry['gemini-3.1-flash-lite'], 'gemini-3.1-flash-lite should be registered');
  const model = modelRegistry['gemini-3.1-flash-lite'];
  assert.strictEqual(model.provider, 'tarqaai');
  assert.strictEqual(model.enabled, true);
  assert.ok(model.contextWindow);
});

test('Unit Tests - Response Normalizer', (t) => {
  const normalized = normalizeResponse({
    id: 'test-id',
    provider: 'tarqaai',
    model: 'gemini-3.1-flash-lite',
    content: 'Hello world!',
    promptTokens: 10,
    completionTokens: 20,
    totalTokens: 30
  });

  assert.strictEqual(normalized.id, 'test-id');
  assert.strictEqual(normalized.provider, 'tarqaai');
  assert.strictEqual(normalized.model, 'gemini-3.1-flash-lite');
  assert.strictEqual(normalized.choices[0].message.content, 'Hello world!');
  assert.strictEqual(normalized.usage.total_tokens, 30);
});

test('Unit Tests - Validation Middleware', (t) => {
  // 1. validateModel middleware
  const req1 = { body: {} };
  const res1 = mockResponse();
  validateModel(req1, res1, () => {});
  assert.strictEqual(res1.statusCode, 400);
  assert.strictEqual(res1.jsonData.error.code, 'VALIDATION_ERROR');

  const req2 = { body: { model: 'invalid-model' } };
  const res2 = mockResponse();
  validateModel(req2, res2, () => {});
  assert.strictEqual(res2.statusCode, 400);

  const req3 = { body: { model: 'gemini-3.1-flash-lite' } };
  const res3 = mockResponse();
  let calledNext = false;
  validateModel(req3, res3, () => { calledNext = true; });
  assert.strictEqual(calledNext, true);

  // 2. validateMessages middleware
  const reqMsg1 = { body: { model: 'gemini-3.1-flash-lite' } }; // missing messages
  const resMsg1 = mockResponse();
  validateMessages(reqMsg1, resMsg1, () => {});
  assert.strictEqual(resMsg1.statusCode, 400);

  const reqMsg2 = { body: { model: 'gemini-3.1-flash-lite', messages: [] } }; // empty
  const resMsg2 = mockResponse();
  validateMessages(reqMsg2, resMsg2, () => {});
  assert.strictEqual(resMsg2.statusCode, 400);
});

test('Unit Tests - Retry Logic', async (t) => {
  let calls = 0;
  const testFn = async () => {
    calls++;
    if (calls === 1) {
      const err = new Error('Gateway Error');
      err.status = 502;
      throw err;
    }
    return 'success';
  };

  const result = await retryRequest(testFn, 2, 10);
  assert.strictEqual(result, 'success');
  assert.strictEqual(calls, 2);
});

test('Integration Tests - Dynamic Models Endpoint', async (t) => {
  const modelsRoute = require('./src/routes/models');
  const req = {};
  const res = mockResponse();
  
  // mock route handler call
  modelsRoute.stack[0].route.stack[0].handle(req, res);
  assert.ok(Array.isArray(res.jsonData), 'Should return list of models');
  const hasGemini = res.jsonData.some(m => m.id === 'gemini-3.1-flash-lite');
  assert.ok(hasGemini, 'Gemini model should be returned in dynamic models endpoint');
});

test('Integration Tests - Gateway Success', async (t) => {
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    assert.strictEqual(url, 'https://dev.tarqaai.com/api/v1/chat/completions');
    return {
      ok: true,
      text: async () => JSON.stringify({
        id: 'mock-id',
        message: 'Mocked response content',
        usage: { prompt_tokens: 5, completion_tokens: 10, total_tokens: 15 }
      })
    };
  };

  const response = await aiGateway.generateResponse(
    [{ role: 'user', content: 'test' }],
    'gemini-3.1-flash-lite'
  );

  assert.strictEqual(response.choices[0].message.content, 'Mocked response content');
  assert.strictEqual(response.usage.total_tokens, 15);

  global.fetch = originalFetch;
});

test('Integration Tests - Rate Limit Handling', async (t) => {
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    return {
      ok: false,
      status: 429,
      text: async () => JSON.stringify({
        error: { message: 'flagship model limit reached' }
      })
    };
  };

  try {
    await aiGateway.generateResponse(
      [{ role: 'user', content: 'rate limit test unique prompt' }],
      'gemini-3.1-flash-lite'
    );
    assert.fail('Should have thrown an error');
  } catch (err) {
    assert.strictEqual(err.status, 429);
    assert.strictEqual(err.normalizedError.error.code, 'RATE_LIMIT');
  }

  global.fetch = originalFetch;
});


test('Integration Tests - Timeout Handling', async (t) => {
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    const err = new Error('The request was aborted.');
    err.name = 'AbortError';
    throw err;
  };

  try {
    await aiGateway.generateResponse(
      [{ role: 'user', content: 'timeout test unique prompt' }],
      'gemini-3.1-flash-lite'
    );
    assert.fail('Should have thrown timeout error');
  } catch (err) {
    assert.strictEqual(err.status, 408);
    assert.strictEqual(err.normalizedError.error.code, 'TIMEOUT');
  }

  global.fetch = originalFetch;
});

test('Unit Tests - Circuit Breaker', (t) => {
  const cb = new CircuitBreaker('test-breaker', 2, 50);
  assert.strictEqual(cb.state, 'CLOSED');
  assert.strictEqual(cb.canRequest(), true);

  // Trigger first failure
  cb.recordFailure();
  assert.strictEqual(cb.state, 'CLOSED');

  // Trigger second failure -> OPEN
  cb.recordFailure();
  assert.strictEqual(cb.state, 'OPEN');
  assert.strictEqual(cb.canRequest(), false);
});

test('Integration Tests - Caching Prompt Retrieval', async (t) => {
  const originalFetch = global.fetch;
  let fetchCalls = 0;
  global.fetch = async (url, options) => {
    fetchCalls++;
    return {
      ok: true,
      text: async () => JSON.stringify({
        id: 'cached-id',
        message: `Response count ${fetchCalls}`,
        usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 }
      })
    };
  };

  const messages = [{ role: 'user', content: 'unique cache test prompt' }];

  // Call 1: Populates cache
  const res1 = await aiGateway.generateResponse(messages, 'gemini-3.1-flash-lite');
  assert.strictEqual(res1.choices[0].message.content, 'Response count 1');

  // Call 2: Should hit cache
  const res2 = await aiGateway.generateResponse(messages, 'gemini-3.1-flash-lite');
  assert.strictEqual(res2.choices[0].message.content, 'Response count 1'); // exact same content!
  assert.strictEqual(fetchCalls, 1); // fetch should have been called only once!

  global.fetch = originalFetch;
});

test('Integration Tests - Provider Fallback', async (t) => {
  const originalFetch = global.fetch;
  let fetchTarget = null;
  global.fetch = async (url, options) => {
    // If it's TarqaAI, return 500 so it triggers fallback
    if (url.includes('tarqaai.com')) {
      return {
        ok: false,
        status: 500,
        text: async () => JSON.stringify({ error: { message: 'TarqaAI Server Down' } })
      };
    }
    // If it's OpenRouter, succeed!
    if (url.includes('openrouter.ai')) {
      fetchTarget = 'openrouter';
      return {
        ok: true,
        text: async () => JSON.stringify({
          id: 'fallback-ok',
          choices: [{ message: { content: 'Fallback worked!' } }]
        })
      };
    }
    return { ok: false, status: 404 };
  };

  const response = await aiGateway.generateResponse(
    [{ role: 'user', content: 'trigger fallback' }],
    'gemini-3.1-flash-lite' // will trigger fallbackModel: 'openai/gpt-3.5-turbo' (provider: openrouter)
  );

  assert.strictEqual(response.choices[0].message.content, 'Fallback worked!');
  assert.strictEqual(fetchTarget, 'openrouter');

  global.fetch = originalFetch;
});

