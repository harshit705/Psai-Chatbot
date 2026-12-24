const { neon } = require('@neondatabase/serverless');

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

let sqlClient = null;
if (connectionString) {
  sqlClient = neon(connectionString, { fullResults: true });
}

async function query(text, params = []) {
  if (!sqlClient) {
    throw new Error('DATABASE_URL (or POSTGRES_URL) environment variable is missing.');
  }
  return sqlClient.query(text, params);
}

const pool = {
  query,
  end: async () => {},
};

/**
 * Connect to Neon PostgreSQL over HTTPS (port 443) and ensure tables/indexes exist.
 */
async function connectDB() {
  if (!connectionString) {
    throw new Error('DATABASE_URL (or POSTGRES_URL) environment variable is missing.');
  }

  await query('SELECT 1');

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      avatar TEXT DEFAULT NULL,
      reset_token VARCHAR(255) DEFAULT NULL,
      reset_token_expiry TIMESTAMPTZ DEFAULT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS chats (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      session_name VARCHAR(255) NOT NULL DEFAULT 'default',
      messages JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (user_id, session_name)
    )
  `);

  await query(`
    CREATE INDEX IF NOT EXISTS idx_chats_user_session ON chats (user_id, session_name)
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS daily_usage (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
      request_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, usage_date)
    )
  `);

  console.log('✅ Neon PostgreSQL connected successfully (HTTPS/443)');
}

async function closeDB() {
  return Promise.resolve();
}

module.exports = {
  pool,
  connectDB,
  closeDB,
  query,
};
