const aiProviders = require('../../config/aiProviders');
const normalizeResponse = require('../../utils/normalizeResponse');

async function generateChatCompletion(messages, model, options = {}) {
  let config = { ...aiProviders.openai };
  let targetModel = model;

  if (!config.apiKey && process.env.OPENROUTER_API_KEY) {
    config.apiKey = process.env.OPENROUTER_API_KEY;
    config.apiUrl = process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions';
    if (model === 'gpt-4o') {
      targetModel = 'openai/gpt-4o';
    }
  }

  if (!config.apiKey) {
    const err = new Error('OpenAI API key is missing on the server.');
    err.status = 500;
    throw err;
  }

  const payload = {
    model: targetModel,
    messages: messages,
    temperature: options.temperature || 0.7,
    max_tokens: options.maxTokens || 4096,
    stream: options.onChunk ? true : false
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || 30000);

  try {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    };

    if (config.apiUrl.includes('openrouter.ai')) {
      headers['HTTP-Referer'] = 'https://psai-chatbot.vercel.app';
      headers['X-Title'] = 'PSAI Chatbot';
    }

    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        const err = new Error('Invalid JSON response from OpenAI.');
        err.status = response.status;
        throw err;
      }
      const errMsg = data.error?.message || data.message || `OpenAI error: ${response.status}`;
      const err = new Error(errMsg);
      err.status = response.status;
      err.rawError = data.error || data;
      throw err;
    }

    if (options.onChunk) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          const cleaned = line.trim();
          if (!cleaned) continue;
          if (cleaned === 'data: [DONE]') continue;
          
          if (cleaned.startsWith('data: ')) {
            try {
              const json = JSON.parse(cleaned.substring(6));
              const content = json.choices?.[0]?.delta?.content || '';
              if (content) {
                options.onChunk(content);
              }
            } catch (e) {
              // Ignore partial JSON parsing errors
            }
          }
        }
      }

      return normalizeResponse({
        id: `openai-stream-${Date.now()}`,
        provider: 'openai',
        model: model,
        content: '',
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0
      });
    }

    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      const err = new Error('Invalid JSON response from OpenAI.');
      err.status = 502;
      throw err;
    }

    const choice = data.choices && data.choices[0];
    const content = choice?.message?.content || '';
    const usage = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

    return normalizeResponse({
      id: data.id,
      provider: 'openai',
      model: model,
      content: content,
      promptTokens: usage.prompt_tokens,
      completionTokens: usage.completion_tokens,
      totalTokens: usage.total_tokens
    });

  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      const err = new Error('Request timed out after 30 seconds.');
      err.status = 408;
      throw err;
    }
    throw error;
  }
}

module.exports = { generateChatCompletion };
