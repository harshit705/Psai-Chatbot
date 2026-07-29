function normalizeResponse({ id, provider, model, content, promptTokens, completionTokens, totalTokens }) {
  return {
    id: id || `${provider}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    provider: provider || 'unknown',
    model: model || 'unknown',
    choices: [
      {
        message: {
          role: 'assistant',
          content: content || ''
        }
      }
    ],
    usage: {
      prompt_tokens: promptTokens || 0,
      completion_tokens: completionTokens || 0,
      total_tokens: totalTokens || 0
    }
  };
}

module.exports = normalizeResponse;
