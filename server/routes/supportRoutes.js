const express = require('express');
const router = express.Router();

const {
    sendSupportMessage,
    getSupportMessages,
  } = require('../controllers/supportController');
  const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getSupportMessages);
router.post('/', sendSupportMessage);
module.exports = router;