const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getAllSupportMessages,resolveSupportMessage,deleteSupportMessage,
} = require('../controllers/adminSupportController');

router.use(protect);
router.use(authorize('Admin'));

router.get('/', getAllSupportMessages);
router.patch('/:id/resolve', resolveSupportMessage);
router.delete('/:id', deleteSupportMessage);

module.exports = router;