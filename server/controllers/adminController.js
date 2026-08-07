const User = require('../models/User');
const Credential = require('../models/Credential');
const SecureNote = require('../models/SecureNote');
const LoginHistory = require('../models/LoginHistory');
const SupportMessage = require('../models/SupportMessage');
const { AppError } = require('../middleware/errorHandler');
// ---------------------------------------------------------------------------
// @desc    Get all users (with basic pagination)
// @route   GET /api/admin/users?page=1&limit=20
// @access  Private (Admin only)
// ---------------------------------------------------------------------------
const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: users.map((u) => u.toSafeObject()),
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Search users
// @route   GET /api/admin/users/search?q=sandeep
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: {
        users: users.map((user) => user.toSafeObject()),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Get user details
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    res.status(200).json({
      success: true,
      data: {
        user: user.toSafeObject(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Delete a user by ID
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
// ---------------------------------------------------------------------------
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      throw new AppError('You cannot delete your own admin account.', 400);
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: `User '${user.email}' has been deleted.`,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Update a user's role
// @route   PATCH /api/admin/users/:id/role
// @access  Private (Admin only)
// ---------------------------------------------------------------------------
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (id === req.user._id.toString()) {
      throw new AppError('You cannot change your own role.', 400);
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to '${role}'.`,
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Block a user
// @route   PATCH /api/admin/users/:id/block
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const blockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      throw new AppError('You cannot block your own admin account.', 400);
    }

    const user = await User.findById(id);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    // Lock account for 100 years (effectively blocked until unblocked)
    user.lockUntil = new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000);

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User has been blocked successfully.',
      data: {
        user: user.toSafeObject(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Unblock a user
// @route   PATCH /api/admin/users/:id/unblock
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const unblockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.lockUntil = null;
    user.failedLoginAttempts = 0;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User has been unblocked successfully.',
      data: {
        user: user.toSafeObject(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    View login history (all users, or filter by ?userId=)
// @route   GET /api/admin/login-history?page=1&limit=20&userId=...
// @access  Private (Admin only)
// ---------------------------------------------------------------------------
const getLoginHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.userId) {
      filter.user = req.query.userId;
    }

    const [history, total] = await Promise.all([
      LoginHistory.find(filter)
        .sort({ loginTime: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'name email role'),
      LoginHistory.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        history,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Admin Dashboard Statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const getDashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalAdmins = await User.countDocuments({
      role: 'Admin',
    });

    const totalCredentials = await Credential.countDocuments();

    const totalSecureNotes = await SecureNote.countDocuments();

    const totalLoginHistory = await LoginHistory.countDocuments();

    const totalSupportTickets = await SupportMessage.countDocuments();
    
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email createdAt");
    
    const recentTickets = await SupportMessage.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name email");

    const lockedAccounts = await User.countDocuments({
      lockUntil: { $gt: new Date() },
    });

    const verifiedUsers = await User.countDocuments({
      isVerified: true,
    });

    res.status(200).json({
      success: true,
      data: {
  totalUsers,
  totalAdmins,
  totalCredentials,
  totalSecureNotes,
  totalLoginHistory,
  totalSupportTickets,
  lockedAccounts,
  verifiedUsers,
  recentUsers,
  recentTickets,
},
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Registration Statistics
// @route   GET /api/admin/registration-stats
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const getRegistrationStats = async (req, res, next) => {
  try {
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [today, thisWeek, thisMonth, totalUsers] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: startOfToday } }),
      User.countDocuments({ createdAt: { $gte: startOfWeek } }),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
      User.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        today,
        thisWeek,
        thisMonth,
        totalUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard,getAllUsers,searchUsers,getUserById, deleteUser, updateUserRole,blockUser,unblockUser, getLoginHistory,getRegistrationStats };
