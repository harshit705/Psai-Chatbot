const logger = {
  logGatewayRequest: ({ provider, model, latency, status, tokens, requestId, ip, userAgent }) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'info',
      type: 'metric',
      requestId: requestId || 'unknown',
      provider: provider || 'unknown',
      model: model || 'unknown',
      latency: typeof latency === 'number' ? latency : 0,
      status: status || 'unknown',
      tokens: tokens || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      ip: ip || 'unknown',
      userAgent: userAgent || 'unknown'
    };
    console.log(JSON.stringify(logEntry));
  },
  error: (message, meta = {}) => {
    console.error(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      message,
      ...meta
    }));
  },
  info: (message, meta = {}) => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message,
      ...meta
    }));
  }
};

module.exports = logger;
