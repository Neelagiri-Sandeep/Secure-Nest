const { validationResult } = require('express-validator');

/**
 * Runs after express-validator check chains and collects any
 * validation errors into a single, consistent JSON response.
 * Usage: router.post('/route', [validator chains], validateRequest, controller)
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }

  next();
};

module.exports = validateRequest;
