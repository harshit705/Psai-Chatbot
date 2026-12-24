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

function mockResponse() {
  const res = {
    status: function (code) {
      this.statusCode = code;
      return this;
    },
    json: function (data) {
      this.jsonData = data;
      return this;
    }
  };
  return res;
}

test('Unit Tests - Model Registry', () => {
  assert.ok(modelRegistry['openai/gpt-4o-mini'], 'openai/gpt-4o-mini should be registered');
  const model = modelRegistry['openai/gpt-4o-mini'];
  assert.strictEqual(model.provider, 'openrouter');
  assert.strictEqual(model.enabled, true);
  assert.ok(model.contextWindow);
});

test('Unit Tests - Response Normalizer', () => {
  const normalized = normalizeResponse({
    id: 'test-id',
    provider: 'openrouter',
    model: 'openai/gpt-4o-mini',
    content: 'Hello world!',
    promptTokens: 10,
    completionTokens: 20,
    totalTokens: 30
  });

  assert.strictEqual(normalized.id, 'test-id');
  assert.strictEqual(normalized.provider, 'openrouter');
  assert.strictEqual(normalized.model, 'openai/gpt-4o-mini');
  assert.strictEqual(normalized.choices[0].message.content, 'Hello world!');
  assert.strictEqual(normalized.usage.total_tokens, 30);
});

test('Unit Tests - Validation Middleware', () => {
  const req1 = { body: {} };
  const res1 = mockResponse();
  validateModel(req1, res1, () => {});
  assert.strictEqual(res1.statusCode, 400);
  assert.strictEqual(res1.jsonData.error.code, 'VALIDATION_ERROR');

  const req2 = { body: { model: 'invalid-model' } };
  const res2 = mockResponse();
  validateModel(req2, res2, () => {});
  assert.strictEqual(res2.statusCode, 400);

  const req3 = { body: { model: 'openai/gpt-4o-mini' } };
  const res3 = mockResponse();
  let calledNext = false;
  validateModel(req3, res3, () => { calledNext = true; });
  assert.strictEqual(calledNext, true);

  const reqMsg1 = { body: { model: 'openai/gpt-4o-mini' } };
  const resMsg1 = mockResponse();
  validateMessages(reqMsg1, resMsg1, () => {});
  assert.strictEqual(resMsg1.statusCode, 400);

  const reqMsg2 = { body: { model: 'openai/gpt-4o-mini', messages: [] } };
  const resMsg2 = mockResponse();
  validateMessages(reqMsg2, resMsg2, () => {});
  assert.strictEqual(resMsg2.statusCode, 400);
});

test('Unit Tests - Retry Logic', async () => {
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

test('Integration Tests - Dynamic Models Endpoint', async () => {
  const modelsRoute = require('./src/routes/models');
  const req = {};
  const res = mockResponse();

  modelsRoute.stack[0].route.stack[0].handle(req, res);
  assert.ok(Array.isArray(res.jsonData), 'Should return list of models');
  const hasBaseModel = res.jsonData.some(m => m.id === 'openai/gpt-4o-mini');
  assert.ok(hasBaseModel, 'Base model should be returned in dynamic models endpoint');
});

test('Integration Tests - Gateway Success', async () => {
  const originalFetch = global.fetch;
  global.fetch = async (url) => {
    assert.strictEqual(url, 'https://openrouter.ai/api/v1/chat/completions');
    return {
      ok: true,
      text: async () => JSON.stringify({
        id: 'mock-id',
        choices: [{ message: { content: 'Mocked response content' } }],
        usage: { prompt_tokens: 5, completion_tokens: 10, total_tokens: 15 }
      })
    };
  };

  const response = await aiGateway.generateResponse(
    [{ role: 'user', content: 'test' }],
    'openai/gpt-4o-mini'
  );

  assert.strictEqual(response.choices[0].message.content, 'Mocked response content');
  assert.strictEqual(response.usage.total_tokens, 15);

  global.fetch = originalFetch;
});

test('Integration Tests - Rate Limit Handling', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    ok: false,
    status: 429,
    text: async () => JSON.stringify({
      error: { message: 'rate limit reached' }
    })
  });

  try {
    await aiGateway.generateResponse(
      [{ role: 'user', content: 'rate limit test unique prompt' }],
      'openai/gpt-4o-mini'
    );
    assert.fail('Should have thrown an error');
  } catch (err) {
    assert.strictEqual(err.status, 429);
    assert.strictEqual(err.normalizedError.error.code, 'RATE_LIMIT');
  }

  global.fetch = originalFetch;
});

test('Integration Tests - Timeout Handling', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => {
    const err = new Error('The request was aborted.');
    err.name = 'AbortError';
    throw err;
  };

  try {
    await aiGateway.generateResponse(
      [{ role: 'user', content: 'timeout test unique prompt' }],
      'openai/gpt-4o-mini'
    );
    assert.fail('Should have thrown timeout error');
  } catch (err) {
    assert.strictEqual(err.status, 408);
    assert.strictEqual(err.normalizedError.error.code, 'TIMEOUT');
  }

  global.fetch = originalFetch;
});

test('Unit Tests - Circuit Breaker', () => {
  const cb = new CircuitBreaker('test-breaker', 2, 50);
  assert.strictEqual(cb.state, 'CLOSED');
  assert.strictEqual(cb.canRequest(), true);

  cb.recordFailure();
  assert.strictEqual(cb.state, 'CLOSED');

  cb.recordFailure();
  assert.strictEqual(cb.state, 'OPEN');
  assert.strictEqual(cb.canRequest(), false);
});

test('Integration Tests - Caching Prompt Retrieval', async () => {
  const originalFetch = global.fetch;
  let fetchCalls = 0;
  global.fetch = async () => {
    fetchCalls++;
    return {
      ok: true,
      text: async () => JSON.stringify({
        id: 'cached-id',
        choices: [{ message: { content: `Response count ${fetchCalls}` } }],
        usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 }
      })
    };
  };

  const messages = [{ role: 'user', content: 'unique cache test prompt' }];

  const res1 = await aiGateway.generateResponse(messages, 'openai/gpt-4o-mini');
  assert.strictEqual(res1.choices[0].message.content, 'Response count 1');

  const res2 = await aiGateway.generateResponse(messages, 'openai/gpt-4o-mini');
  assert.strictEqual(res2.choices[0].message.content, 'Response count 1');
  assert.strictEqual(fetchCalls, 1);

  global.fetch = originalFetch;
});

test('Integration Tests - Retry Recovery on 500', async () => {
  const originalFetch = global.fetch;
  let attempts = 0;
  global.fetch = async () => {
    attempts++;
    if (attempts === 1) {
      return {
        ok: false,
        status: 500,
        text: async () => JSON.stringify({ error: { message: 'Temporary server error' } })
      };
    }
    return {
      ok: true,
      text: async () => JSON.stringify({
        id: 'retry-ok',
        choices: [{ message: { content: 'Recovered after retry!' } }]
      })
    };
  };

  const response = await aiGateway.generateResponse(
    [{ role: 'user', content: 'trigger retry recovery' }],
    'openai/gpt-4o-mini'
  );

  assert.strictEqual(response.choices[0].message.content, 'Recovered after retry!');
  assert.strictEqual(attempts, 2);

  global.fetch = originalFetch;
});
