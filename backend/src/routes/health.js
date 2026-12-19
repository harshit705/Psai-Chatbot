const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const aiProviders = require('../config/aiProviders');
const aiGateway = require('../services/aiGateway');

// GET /api/health
router.get('/', async (req, res) => {
  let dbConnected = false;
  try {
    await pool.query('SELECT 1');
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'healthy' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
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
    const timeout = setTimeout(() => controller.abort(), 2000);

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
