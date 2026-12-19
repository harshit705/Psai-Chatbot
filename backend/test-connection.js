// Neon PostgreSQL Connection Test Script
// Run this to check if PostgreSQL is connected: node test-connection.js

require('dotenv').config();
const { connectDB, closeDB, pool } = require('./src/config/db');

const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!dbUrl) {
  console.error('❌ DATABASE_URL environment variable is not defined in your .env file.');
  process.exit(1);
}

console.log('🔄 Testing Neon PostgreSQL connection...');
console.log('📍 Connection URI:', dbUrl.replace(/\/\/.*@/, '//***:***@'));

connectDB()
  .then(async () => {
    const res = await pool.query('SELECT current_database() AS db, version() AS version');
    console.log('✅ Database:', res.rows[0].db);
    console.log('✅ Version:', res.rows[0].version.split(',')[0]);
    await closeDB();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('❌ PostgreSQL connection error:', err.message);
    await closeDB().catch(() => {});
    process.exit(1);
  });
