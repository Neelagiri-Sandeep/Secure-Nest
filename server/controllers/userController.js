const User = require('../models/User');
const Credential = require('../models/Credential');
const SecureNote = require('../models/SecureNote');
const SupportMessage = require('../models/SupportMessage');
const LoginHistory = require('../models/LoginHistory');
const { AppError } = require('../middleware/errorHandler');

// ---------------------------------------------------------------------------
// @desc    Get the logged-in user's profile
// @route   GET /api/users/profile
// @access  Private
// ---------------------------------------------------------------------------
const getProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: { user: req.user.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Update the logged-in user's profile (name and/or email)
// @route   PUT /api/users/profile
// @access  Private
// ---------------------------------------------------------------------------
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        throw new AppError('That email is already in use by another account.', 409);
      }
      user.email = email.toLowerCase();
      user.isVerified = false; // require re-verification of new email
    }

    if (name) {
      user.name = name;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Dashboard Overview
// @route   GET /api/users/dashboard/overview
// @access  Private
// ---------------------------------------------------------------------------
const getDashboardOverview = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalPasswords,
      totalNotes,
      totalTickets,
      lastLogin,
    ] = await Promise.all([
      Credential.countDocuments({ user: userId }),
      SecureNote.countDocuments({ user: userId }),
      SupportMessage.countDocuments({ user: userId }),
      LoginHistory.findOne({ user: userId }).sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalPasswords,
        totalNotes,
        totalTickets,
        lastLogin: lastLogin?.createdAt || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// Change Password
// @route PUT /api/users/change-password
// @access Private
// ---------------------------------------------------------------------------
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      throw new AppError("User not found.", 404);
    }

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      throw new AppError("Current password is incorrect.", 400);
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getDashboardOverview, changePassword, };
