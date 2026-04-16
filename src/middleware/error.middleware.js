const { AppError } = require('../utils/AppError');

function errorMiddleware(err, _req, res, _next) {
  if (err && err.code === 11000) {
    res.status(409).json({ error: 'Запись с таким уникальным полем уже существует' });
    return;
  }

  const statusCode = err instanceof AppError ? err.statusCode : err.statusCode || 500;
  const message =
    err instanceof AppError
      ? err.message
      : statusCode === 500
        ? 'Внутренняя ошибка сервера'
        : err.message;

  if (statusCode === 500 && process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && statusCode === 500 && { detail: err.message }),
  });
}

module.exports = { errorMiddleware };
