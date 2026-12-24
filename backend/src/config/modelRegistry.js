const modelRegistry = {
  'openai/gpt-4o-mini': {
    id: 'openai/gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openrouter',
    category: 'General',
    description: 'Fast, capable base model powered by OpenRouter.',
    badge: 'Base',
    contextWindow: 128000,
    supportsStreaming: true,
    supportsImages: true,
    enabled: true,
    defaultTemperature: 0.7,
    maxTokens: 4096,
  },
};

module.exports = modelRegistry;
