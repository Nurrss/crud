const { body } = require('express-validator');
const { User } = require('../models/User');
const { AppError } = require('../utils/AppError');
const { signToken } = require('../utils/jwt');
const { asyncHandler } = require('../middleware/asyncHandler');

const registerValidators = [
  body('fullName').trim().notEmpty().withMessage('Укажите ФИО'),
  body('birthDate').isISO8601().withMessage('Укажите дату рождения в формате ISO 8601'),
  body('email').isEmail().normalizeEmail().withMessage('Укажите корректный email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Пароль не короче 6 символов'),
];

const loginValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Укажите корректный email'),
  body('password').notEmpty().withMessage('Укажите пароль'),
];

const register = asyncHandler(async (req, res) => {
  const { fullName, birthDate, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    throw new AppError('Пользователь с таким email уже зарегистрирован', 409);
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    fullName,
    birthDate: new Date(birthDate),
    email,
    passwordHash,
    role: 'user',
    isActive: true,
  });

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  res.status(201).json({
    token,
    user: user.toJSON(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Неверный email или пароль', 401);
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    throw new AppError('Неверный email или пароль', 401);
  }

  if (!user.isActive) {
    throw new AppError('Учётная запись заблокирована', 403);
  }

  const token = signToken({
    sub: user._id.toString(),
    role: user.role,
  });

  res.json({
    token,
    user: user.toJSON(),
  });
});

module.exports = {
  register,
  login,
  registerValidators,
  loginValidators,
};
