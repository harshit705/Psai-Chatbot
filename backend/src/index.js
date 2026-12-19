require('dotenv').config();

// Fail-fast environment validation
const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!dbUrl) {
  console.error(JSON.stringify({
    level: 'error',
    timestamp: new Date().toISOString(),
    message: "CRITICAL STARTUP ERROR: Environment variable 'DATABASE_URL' (or 'POSTGRES_URL') is missing."
  }));
  process.exit(1);
}

const app = require('./app');
const { connectDB, closeDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

let server;

async function startServer() {
  try {
    await connectDB();
    server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ PostgreSQL connection error:', err.message);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('Received shutdown signal, shutting down gracefully...');
  const closeDbAndExit = async () => {
    try {
      await closeDB();
      console.log('PostgreSQL pool closed.');
      process.exit(0);
    } catch (err) {
      console.error('Error during database disconnection:', err);
      process.exit(1);
    }
  };

  if (server) {
    server.close(async () => {
      console.log('HTTP server closed.');
      await closeDbAndExit();
    });
  } else {
    await closeDbAndExit();
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
