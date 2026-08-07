const express = require('express');
const router = express.Router();

const { getDashboard,getAllUsers,searchUsers,getUserById, deleteUser, updateUserRole,blockUser,unblockUser, getLoginHistory,getRegistrationStats, } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { updateUserRoleValidator } = require('../validators/authValidator');

// All routes below require authentication AND the Admin role
router.use(protect, authorize('Admin'));

router.get('/dashboard', getDashboard);
router.get('/users/search', searchUsers);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/role', updateUserRoleValidator, validateRequest, updateUserRole);
router.patch('/users/:id/block', blockUser);
router.patch('/users/:id/unblock', unblockUser);
router.get('/login-history', getLoginHistory);
router.get('/registration-stats', getRegistrationStats);

module.exports = router;
