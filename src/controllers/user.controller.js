const { body, param } = require('express-validator');
const mongoose = require('mongoose');
const { User } = require('../models/User');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../middleware/asyncHandler');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

const idParamValidator = param('id')
  .custom((value) => {
    if (!isValidObjectId(value)) {
      throw new Error('Некорректный идентификатор');
    }
    return true;
  });

const updateStatusValidators = [
  idParamValidator,
  body('isActive').isBoolean().withMessage('Поле isActive должно быть boolean'),
];

function canReadUser(auth, targetId) {
  return auth.role === 'admin' || auth.userId === targetId;
}

function canChangeStatus(auth, targetId, nextIsActive) {
  if (nextIsActive === false) {
    return auth.role === 'admin' || auth.userId === targetId;
  }
  return auth.role === 'admin';
}

const getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!canReadUser(req.auth, id)) {
    throw new AppError('Недостаточно прав', 403);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('Пользователь не найден', 404);
  }

  res.json(user.toJSON());
});

const list = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users: users.map((u) => u.toJSON()) });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (!canChangeStatus(req.auth, id, isActive)) {
    throw new AppError('Недостаточно прав', 403);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('Пользователь не найден', 404);
  }

  user.isActive = isActive;
  await user.save();

  res.json(user.toJSON());
});

module.exports = {
  getById,
  list,
  updateStatus,
  idParamValidator,
  updateStatusValidators,
};
