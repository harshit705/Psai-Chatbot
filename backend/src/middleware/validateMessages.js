function validateMessages(req, res, next) {
  const { messages } = req.body;

  if (!messages) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The messages parameter is required.'
      }
    });
  }

  if (!Array.isArray(messages)) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The messages parameter must be an array.'
      }
    });
  }

  if (messages.length === 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The messages array cannot be empty.'
      }
    });
  }

  const validRoles = ['system', 'user', 'assistant'];
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    
    if (!msg || typeof msg !== 'object') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Message at index ${i} is not a valid object.`
        }
      });
    }

    if (!msg.role) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Message at index ${i} is missing the role field.`
        }
      });
    }

    if (!validRoles.includes(msg.role)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Message at index ${i} has an invalid role: '${msg.role}'. Valid roles are: ${validRoles.join(', ')}.`
        }
      });
    }

    if (msg.content === undefined || msg.content === null) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Message at index ${i} is missing the content field.`
        }
      });
    }

    if (typeof msg.content !== 'string') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Message at index ${i} content must be a string.`
        }
      });
    }
  }

  next();
}

module.exports = validateMessages;
