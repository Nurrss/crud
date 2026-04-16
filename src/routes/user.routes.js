const { Router } = require('express');
const {
  getById,
  list,
  updateStatus,
  idParamValidator,
  updateStatusValidators,
} = require('../controllers/user.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate');

const router = Router();

router.get('/', requireAuth, requireRole('admin'), list);
router.get('/:id', requireAuth, idParamValidator, validateRequest, getById);
router.patch(
  '/:id/status',
  requireAuth,
  ...updateStatusValidators,
  validateRequest,
  updateStatus
);

module.exports = router;
