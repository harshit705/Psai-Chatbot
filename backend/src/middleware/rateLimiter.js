const Usage = require('../models/Usage');

const rateLimits = {};

async function rateLimiter(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const userId = req.user?._id?.toString() || ip;
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 20; // 20 requests per minute

  if (!rateLimits[userId]) {
    rateLimits[userId] = [];
  }

  rateLimits[userId] = rateLimits[userId].filter(timestamp => now - timestamp < windowMs);

  if (rateLimits[userId].length >= maxRequests) {
    return res.status(429).json({
      error: {
        code: 'RATE_LIMIT',
        message: 'Cooldown active: up to 20 requests per minute. Please wait a few seconds.'
      }
    });
  }

  if (req.user?._id) {
    try {
      const usage = await Usage.checkAndIncrementUsage(req.user._id);
      if (!usage.allowed) {
        return res.status(429).json({
          error: {
            code: 'DAILY_LIMIT',
            message: `Daily free limit reached (${usage.used}/${usage.limit} requests today). Your quota resets tomorrow.`,
            usage
          }
        });
      }
      req.dailyUsage = usage;
    } catch (err) {
      console.error('Daily usage check failed:', err.message);
    }
  }

  rateLimits[userId].push(now);
  next();
}

module.exports = rateLimiter;
