const { validationResult } = require('express-validator');
const { AppError } = require('../utils/AppError');

function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array({ onlyFirstError: true })[0];
    next(new AppError(first.msg || 'Ошибка валидации', 400));
    return;
  }
  next();
}

module.exports = { validateRequest };
