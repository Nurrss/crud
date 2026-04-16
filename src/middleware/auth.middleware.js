const { verifyToken } = require('../utils/jwt');
const { AppError } = require('../utils/AppError');
const { User } = require('../models/User');

function extractBearerToken(authorizationHeader) {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return null;
  }
  return authorizationHeader.slice('Bearer '.length).trim();
}

async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      throw new AppError('Требуется авторизация', 401);
    }
    const decoded = verifyToken(token);
    if (!decoded.sub) {
      throw new AppError('Недействительный токен', 401);
    }
    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new AppError('Пользователь не найден', 401);
    }
    if (!user.isActive) {
      throw new AppError('Учётная запись заблокирована', 403);
    }
    req.auth = {
      userId: user._id.toString(),
      role: user.role,
    };
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      next(new AppError('Недействительный или просроченный токен', 401));
      return;
    }
    next(err);
  }
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new AppError('Требуется авторизация', 401));
      return;
    }
    if (!roles.includes(req.auth.role)) {
      next(new AppError('Недостаточно прав', 403));
      return;
    }
    next();
  };
}

module.exports = { requireAuth, requireRole, extractBearerToken };
