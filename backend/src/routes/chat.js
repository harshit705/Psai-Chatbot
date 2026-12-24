const express = require('express');
const Chat = require('../models/Chat');
const { authenticate } = require('../middleware/authMiddleware');
const validateModel = require('../middleware/validateModel');
const validateMessages = require('../middleware/validateMessages');
const aiGateway = require('../services/aiGateway');
const rateLimiter = require('../middleware/rateLimiter');
const Usage = require('../models/Usage');


const router = express.Router();


// Get all sessions for user
router.get('/sessions', authenticate, async (req, res) => {
  try {
    const sessions = await Chat.findSessionsByUser(req.user._id);
    
    // Ensure default session exists
    if (!sessions.includes('default')) {
      sessions.unshift('default');
    }

    res.json({ sessions });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get messages for a session
router.get('/messages/:sessionName', authenticate, async (req, res) => {
  try {
    const { sessionName } = req.params;
    const chat = await Chat.findOne({
      userId: req.user._id,
      sessionName: sessionName || 'default',
    });

    if (!chat) {
      return res.json({ messages: [] });
    }

    res.json({ messages: chat.messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Save message
router.post('/messages', authenticate, async (req, res) => {
  try {
    const { sessionName = 'default', messages } = req.body;

    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages must be an array' });
    }

    let chat = await Chat.findOne({
      userId: req.user._id,
      sessionName,
    });

    if (!chat) {
      chat = new Chat({
        userId: req.user._id,
        sessionName,
        messages,
      });
    } else {
      chat.messages = messages;
    }

    await chat.save();

    res.json({ message: 'Messages saved successfully', chat });
  } catch (error) {
    console.error('Save messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new session
router.post('/sessions', authenticate, async (req, res) => {
  try {
    const { sessionName } = req.body;

    if (!sessionName || !sessionName.trim()) {
      return res.status(400).json({ error: 'Session name is required' });
    }

    const trimmedName = sessionName.trim();

    // Check if session already exists
    const existing = await Chat.findOne({
      userId: req.user._id,
      sessionName: trimmedName,
    });

    if (existing) {
      return res.status(400).json({ error: 'Session name already exists' });
    }

    // Create new session
    const chat = new Chat({
      userId: req.user._id,
      sessionName: trimmedName,
      messages: [],
    });

    await chat.save();

    res.json({ message: 'Session created successfully', sessionName: trimmedName });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete session
router.delete('/sessions/:sessionName', authenticate, async (req, res) => {
  try {
    const { sessionName } = req.params;

    if (sessionName === 'default') {
      return res.status(400).json({ error: 'Cannot delete default session' });
    }

    await Chat.deleteOne({
      userId: req.user._id,
      sessionName,
    });

    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Clear chat for a session
router.delete('/messages/:sessionName', authenticate, async (req, res) => {
  try {
    const { sessionName } = req.params;

    const chat = await Chat.findOne({
      userId: req.user._id,
      sessionName,
    });

    if (chat) {
      chat.messages = [];
      await chat.save();
    }

    res.json({ message: 'Chat cleared successfully' });
  } catch (error) {
    console.error('Clear chat error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/chat/usage (Daily free-tier usage stats)
router.get('/usage', authenticate, async (req, res) => {
  try {
    const usage = await Usage.getDailyUsage(req.user._id);
    res.json(usage);
  } catch (error) {
    console.error('Get usage error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/chat/generate (Secure AI generation proxy)
router.post('/generate', authenticate, rateLimiter, validateModel, validateMessages, async (req, res) => {
  const { messages, model, temperature, maxTokens } = req.body;
  console.log("Selected Model:", model);
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Set X-Request-ID header on response
  res.setHeader('X-Request-ID', requestId);

  const reqInfo = {
    requestId,
    ip: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent']
  };

  try {
    const response = await aiGateway.generateResponse(messages, model, { temperature, maxTokens }, reqInfo);
    res.json(response);
  } catch (error) {
    if (error.normalizedError) {
      return res.status(error.status || 500).json(error.normalizedError);
    }
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message || 'An unexpected error occurred.'
      }
    });
  }
});

// POST /api/chat/generate/stream (Real-time SSE token stream proxy)
router.post('/generate/stream', authenticate, rateLimiter, validateModel, validateMessages, async (req, res) => {
  const { messages, model, temperature, maxTokens } = req.body;
  console.log("Selected Model:", model);
  const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Request-ID', requestId);
  res.flushHeaders();

  const reqInfo = {
    requestId,
    ip: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent']
  };

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  try {
    await aiGateway.generateResponse(
      messages,
      model,
      {
        temperature,
        maxTokens,
        onChunk: (chunk) => {
          if (!clientClosed && !res.writableEnded) {
            res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
          }
        }
      },
      reqInfo
    );
    if (!clientClosed && !res.writableEnded) {
      res.write('data: [DONE]\n\n');
      res.end();
    }
  } catch (error) {
    if (!clientClosed && !res.writableEnded) {
      const errResponse = error.normalizedError || {
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message || 'Streaming failed.'
        }
      };
      res.write(`data: ${JSON.stringify(errResponse)}\n\n`);
      res.end();
    }
  }
});


module.exports = router;

