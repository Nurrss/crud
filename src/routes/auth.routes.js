const { Router } = require('express');
const {
  register,
  login,
  registerValidators,
  loginValidators,
} = require('../controllers/auth.controller');
const { validateRequest } = require('../middleware/validate');

const router = Router();

router.post('/register', registerValidators, validateRequest, register);
router.post('/login', loginValidators, validateRequest, login);

module.exports = router;
