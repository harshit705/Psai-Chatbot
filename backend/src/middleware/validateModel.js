const modelRegistry = require('../config/modelRegistry');

function validateModel(req, res, next) {
  const { model } = req.body;

  if (!model) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The model parameter is required.'
      }
    });
  }

  const registeredModel = modelRegistry[model];
  if (!registeredModel) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: `Model '${model}' does not exist in the model registry.`
      }
    });
  }

  if (registeredModel.enabled === false) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: `Model '${model}' is currently disabled.`
      }
    });
  }

  next();
}

module.exports = validateModel;
