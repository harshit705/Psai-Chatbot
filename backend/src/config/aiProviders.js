const dotenv = require('dotenv');
dotenv.config();

const aiProviders = {
  tarqaai: {
    apiKey: process.env.TARQAAI_API_KEY || 'tai-97744de242462b46cf19678d37351784',
    apiUrl: process.env.TARQAAI_API_URL || 'https://dev.tarqaai.com/api/v1/chat/completions',
  },
  openrouter: {
    apiKey: process.env.OPENROUTER_API_KEY,
    apiUrl: process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    apiUrl: process.env.OPENAI_API_URL || 'https://api.openai.com/v1/chat/completions',
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    apiUrl: process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages',
  },
  gateway: {
    defaultModel: process.env.DEFAULT_MODEL || 'gemini-3.1-flash-lite',
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10),
    maxRetries: parseInt(process.env.MAX_RETRIES || '2', 10),
  }
};

module.exports = aiProviders;
