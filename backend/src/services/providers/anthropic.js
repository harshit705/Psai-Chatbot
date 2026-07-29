const aiProviders = require('../../config/aiProviders');
const normalizeResponse = require('../../utils/normalizeResponse');

async function generateChatCompletion(messages, model, options = {}) {
  let config = { ...aiProviders.anthropic };
  let targetModel = model;
  let useOpenRouter = false;

  if (!config.apiKey && process.env.OPENROUTER_API_KEY) {
    config.apiKey = process.env.OPENROUTER_API_KEY;
    config.apiUrl = process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions';
    if (model === 'claude-3-5-sonnet') {
      targetModel = 'anthropic/claude-sonnet-4.5';
    }
    useOpenRouter = true;
  }

  if (!config.apiKey) {
    const err = new Error('Anthropic API key is missing on the server.');
    err.status = 500;
    throw err;
  }

  if (useOpenRouter) {
    // OpenRouter / OpenAI format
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
      const response = await fetch(config.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
          'HTTP-Referer': 'https://psai-chatbot.vercel.app',
          'X-Title': 'PSAI Chatbot',
        },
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
          const err = new Error('Invalid JSON response from OpenRouter.');
          err.status = response.status;
          throw err;
        }
        const errMsg = data.error?.message || data.message || `OpenRouter error: ${response.status}`;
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
          id: `anthropic-stream-${Date.now()}`,
          provider: 'anthropic',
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
        const err = new Error('Invalid JSON response from OpenRouter.');
        err.status = 502;
        throw err;
      }

      const choice = data.choices && data.choices[0];
      const content = choice?.message?.content || '';
      const usage = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

      return normalizeResponse({
        id: data.id,
        provider: 'anthropic',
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

  // Original Direct Anthropic request logic
  let system = undefined;
  const anthropicMessages = messages.filter(msg => {
    if (msg.role === 'system') {
      system = msg.content;
      return false;
    }
    return true;
  });

  const payload = {
    model: targetModel,
    messages: anthropicMessages,
    system: system,
    temperature: options.temperature || 0.7,
    max_tokens: options.maxTokens || 4096,
    stream: options.onChunk ? true : false
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || 30000);

  try {
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01'
      },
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
        const err = new Error('Invalid JSON response from Anthropic.');
        err.status = response.status;
        throw err;
      }
      const errMsg = data.error?.message || `Anthropic error: ${response.status}`;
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
          
          if (cleaned.startsWith('data: ')) {
            try {
              const json = JSON.parse(cleaned.substring(6));
              const content = json.delta?.text || '';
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
        id: `anthropic-stream-${Date.now()}`,
        provider: 'anthropic',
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
      const err = new Error('Invalid JSON response from Anthropic.');
      err.status = 502;
      throw err;
    }

    const contentText = data.content && data.content[0] ? data.content[0].text : '';
    const inputTokens = data.usage?.input_tokens || 0;
    const outputTokens = data.usage?.output_tokens || 0;

    return normalizeResponse({
      id: data.id,
      provider: 'anthropic',
      model: model,
      content: contentText,
      promptTokens: inputTokens,
      completionTokens: outputTokens,
      totalTokens: inputTokens + outputTokens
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
