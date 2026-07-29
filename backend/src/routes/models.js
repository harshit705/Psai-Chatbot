const express = require('express');
const router = express.Router();
const modelRegistry = require('../config/modelRegistry');

// GET /api/models
router.get('/', (req, res) => {
  try {
    const modelsList = Object.values(modelRegistry).map(model => ({
      id: model.id,
      name: model.name,
      provider: model.provider,
      badge: model.badge,
      description: model.description,
      enabled: model.enabled,
      category: model.category,
      contextWindow: model.contextWindow,
      supportsStreaming: model.supportsStreaming,
      supportsImages: model.supportsImages
    }));

    res.json(modelsList);
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to retrieve available models.'
      }
    });
  }
});

module.exports = router;
