const dns = require('dns');
// Force Google/Cloudflare DNS for MongoDB Atlas SRV record resolution
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const compression = require('compression');
const dotenv = require('dotenv');

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const modelsRoutes = require('./routes/models');
const healthRoutes = require('./routes/health');



// Load environment variables
dotenv.config();

const app = express();

// ✅ CORS Configuration - Frontend URLs allow karo
const allowedOrigins = [
  'https://psai-chatbot.vercel.app',  // ⚠️ APNA ACTUAL VERCEL URL YAHAN DAALO
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174'
];

// Production environment variable se bhi origins add kar sakte ho
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(...process.env.FRONTEND_URL.split(','));
}

// CORS Middleware - Purane wale ko replace karo isse
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (Postman, mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    // Check if origin matches allowed list, vercel previews, or localhost
    if (
      allowedOrigins.indexOf(origin) !== -1 || 
      /\.vercel\.app$/.test(origin) ||
      /^http:\/\/localhost:\d+$/.test(origin)
    ) {
      callback(null, true);
    } else {
      console.log('❌ Blocked by CORS:', origin);
      callback(null, false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// ✅ Enable response compression for faster data transfer
app.use(compression());

// Body Parser Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ✅ MongoDB Atlas Connection
mongoose
  .connect(process.env.MONGODB_URI, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000
  })
  .then(() => {
    console.log('✅ MongoDB Atlas connected successfully');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/models', modelsRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/metrics', (req, res) => res.json(require('./services/aiGateway').getMetrics()));


// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    message: 'Route not found',
    path: req.path 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({ 
    message: err.message || 'Internal server error'
  });
});

module.exports = app;