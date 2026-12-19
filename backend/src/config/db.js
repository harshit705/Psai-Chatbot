const dns = require('dns');
const mongoose = require('mongoose');

let listenersRegistered = false;

/**
 * Connect to MongoDB Atlas with connection lifecycle listeners.
 * Forces public DNS resolvers in non-production environments for SRV lookups.
 */
async function connectDB() {
  if (process.env.NODE_ENV !== 'production') {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB runtime error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected.');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected.');
    });

    listenersRegistered = true;
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  console.log('✅ MongoDB Atlas connected successfully');
}

module.exports = connectDB;
