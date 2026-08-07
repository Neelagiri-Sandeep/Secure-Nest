const express = require('express');
const router = express.Router();

const {
    getProfile,
    updateProfile,
    getDashboardOverview,
    changePassword,
  } = require('../controllers/userController');
  const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { updateProfileValidator } = require('../validators/authValidator');

// All routes below require authentication
router.use(protect);

router.get('/profile', getProfile);
router.get('/dashboard/overview', getDashboardOverview);
router.put('/profile', updateProfileValidator, validateRequest, updateProfile);
router.put('/change-password', changePassword);

module.exports = router;
