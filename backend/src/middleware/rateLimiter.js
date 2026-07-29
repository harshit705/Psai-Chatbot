const rateLimits = {};

function rateLimiter(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const userId = req.user?._id?.toString() || ip;
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 20; // 20 requests per minute

  if (!rateLimits[userId]) {
    rateLimits[userId] = [];
  }

  // Clean up old timestamps
  rateLimits[userId] = rateLimits[userId].filter(timestamp => now - timestamp < windowMs);

  if (rateLimits[userId].length >= maxRequests) {
    return res.status(429).json({
      error: {
        code: 'RATE_LIMIT',
        message: 'Too many requests. Please wait a moment before sending another prompt.'
      }
    });
  }

  rateLimits[userId].push(now);
  next();
}

module.exports = rateLimiter;
