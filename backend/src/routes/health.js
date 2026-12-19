const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const aiProviders = require('../config/aiProviders');
const aiGateway = require('../services/aiGateway');

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

// GET /api/health
router.get('/', (req, res) => {
  const readyState = mongoose.connection.readyState;
  const isConnected = readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? 'healthy' : 'degraded',
    database: DB_STATES[readyState] || 'unknown',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// GET /api/health/providers
router.get('/providers', async (req, res) => {
  const tarqaaiConfig = aiProviders.tarqaai;
  const openrouterConfig = aiProviders.openrouter;

  let tarqaaiReachable = false;
  let tarqaaiError = null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000); // 2 second fast timeout

    // Reachability check
    const response = await fetch(tarqaaiConfig.apiUrl.replace('/chat/completions', '/models'), {
      headers: { 'Authorization': `Bearer ${tarqaaiConfig.apiKey}` },
      signal: controller.signal
    });
    
    clearTimeout(timeout);
    tarqaaiReachable = response.ok;
  } catch (error) {
    tarqaaiReachable = false;
    tarqaaiError = error.message;
  }

  res.json({
    timestamp: new Date().toISOString(),
    providers: {
      tarqaai: {
        configured: !!tarqaaiConfig.apiKey,
        reachable: tarqaaiReachable,
        error: tarqaaiError
      },
      openrouter: {
        configured: !!openrouterConfig.apiKey
      }
    },
    gatewayMetrics: aiGateway.getMetrics()
  });
});

// GET /api/metrics
router.get('/metrics', (req, res) => {
  res.json(aiGateway.getMetrics());
});

module.exports = router;
