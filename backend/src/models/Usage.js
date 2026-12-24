const { query } = require('../config/db');

const DAILY_LIMIT = parseInt(process.env.DAILY_REQUEST_LIMIT || '50', 10);

async function getDailyUsage(userId) {
  if (!userId) {
    return { used: 0, limit: DAILY_LIMIT, remaining: DAILY_LIMIT };
  }
  const res = await query(
    `SELECT request_count FROM daily_usage WHERE user_id = $1 AND usage_date = CURRENT_DATE`,
    [userId]
  );
  const used = res.rows[0]?.request_count || 0;
  return {
    used,
    limit: DAILY_LIMIT,
    remaining: Math.max(0, DAILY_LIMIT - used),
  };
}

async function checkAndIncrementUsage(userId) {
  if (!userId) {
    return { allowed: true, used: 0, limit: DAILY_LIMIT, remaining: DAILY_LIMIT };
  }

  const res = await query(
    `INSERT INTO daily_usage (user_id, usage_date, request_count)
     VALUES ($1, CURRENT_DATE, 1)
     ON CONFLICT (user_id, usage_date)
     DO UPDATE SET request_count = daily_usage.request_count + 1
     WHERE daily_usage.request_count < $2
     RETURNING request_count`,
    [userId, DAILY_LIMIT]
  );

  if (res.rows.length === 0) {
    return {
      allowed: false,
      used: DAILY_LIMIT,
      limit: DAILY_LIMIT,
      remaining: 0,
    };
  }

  const used = res.rows[0].request_count;
  return {
    allowed: true,
    used,
    limit: DAILY_LIMIT,
    remaining: Math.max(0, DAILY_LIMIT - used),
  };
}

module.exports = {
  DAILY_LIMIT,
  getDailyUsage,
  checkAndIncrementUsage,
};
