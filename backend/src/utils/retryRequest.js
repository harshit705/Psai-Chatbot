const logger = require('./logger');

async function retryRequest(fn, maxRetries = 2, delayMs = 1000) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt++;
      const status = error.status || error.response?.status;
      const retryableStatuses = [429, 500, 502, 503, 504];

      if (attempt > maxRetries || !retryableStatuses.includes(status)) {
        throw error;
      }

      const backoffDelay = delayMs * Math.pow(2, attempt - 1);
      logger.info(`Retrying request due to status ${status}. Attempt ${attempt}/${maxRetries}. Delaying for ${backoffDelay}ms.`, {
        status,
        attempt,
        maxRetries
      });

      await new Promise(resolve => setTimeout(resolve, backoffDelay));
    }
  }
}

module.exports = retryRequest;
