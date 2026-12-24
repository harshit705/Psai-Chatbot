const dotenv = require('dotenv');
dotenv.config();

const aiProviders = {
  openrouter: {
    apiKey: process.env.OPENROUTER_API_KEY,
    apiUrl: process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions',
  },
  gateway: {
    defaultModel: process.env.DEFAULT_MODEL || 'openai/gpt-4o-mini',
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
    maxRetries: parseInt(process.env.MAX_RETRIES || '2', 10),
  }
};

module.exports = aiProviders;
