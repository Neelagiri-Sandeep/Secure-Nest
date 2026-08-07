const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const LoginHistory = require('../models/LoginHistory');
const { AppError } = require('../middleware/errorHandler');
const otpService = require('../services/otpService');
const { sendWelcomeEmail, sendSecurityAlertEmail } = require('../services/emailService');
const {
  issueTokens,
  verifyAndRotateRefreshToken,
  revokeRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} = require('../services/tokenService');

/**
 * Small helper to pull device/browser/IP metadata off the request
 * for login history logging. Keeps things dependency-free (no ua-parser).
 */
const getRequestMeta = (req) => {
  const ua = req.headers['user-agent'] || 'unknown';
  const ipAddress =
    req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket?.remoteAddress || req.ip || 'unknown';

  let browser = 'unknown';
  if (/chrome/i.test(ua)) browser = 'Chrome';
  else if (/firefox/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua)) browser = 'Safari';
  else if (/edg/i.test(ua)) browser = 'Edge';

  let device = 'Desktop';
  if (/mobile/i.test(ua)) device = 'Mobile';
  else if (/tablet|ipad/i.test(ua)) device = 'Tablet';

  return { ipAddress, browser, device, userAgent: ua };
};

// ---------------------------------------------------------------------------
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// ---------------------------------------------------------------------------
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await User.create({ name, email, password });

    // Kick off email verification flow
    await otpService.createAndSendOTP(user.email, 'EMAIL_VERIFICATION');

    // Fire-and-forget welcome email (don't block the response on it)
    sendWelcomeEmail(user.email, user.name).catch((err) =>
      console.error('Failed to send welcome email:', err.message)
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful. A verification OTP has been sent to your email.',
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};



// ---------------------------------------------------------------------------
// @desc    Log in a user. If 2FA is enabled, an OTP is sent instead of
//          issuing tokens immediately; tokens are only issued after the
//          OTP is verified via /verify-otp with purpose=LOGIN_2FA.
// @route   POST /api/auth/login
// @access  Public
// ---------------------------------------------------------------------------
const login = async (req, res, next) => {
  const { email, password } = req.body;
  const meta = getRequestMeta(req);

  try {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshToken');

    if (!user) {
      await LoginHistory.create({
        email: email.toLowerCase(),
        ...meta,
        status: 'FAILURE',
        reason: 'No account with this email',
      });
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.isLocked) {
      await LoginHistory.create({
        user: user._id,
        email: user.email,
        ...meta,
        status: 'FAILURE',
        reason: 'Account locked due to too many failed attempts',
      });
      const unlockInMinutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
      throw new AppError(
        `Account is locked due to too many failed login attempts. Try again in ${unlockInMinutes} minute(s).`,
        423
      );
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await user.incrementLoginAttempts();
      await LoginHistory.create({
        user: user._id,
        email: user.email,
        ...meta,
        status: 'FAILURE',
        reason: 'Incorrect password',
      });
      throw new AppError('Invalid email or password.', 401);
    }

    // Successful password check — reset any prior failed attempts
    await user.resetLoginAttempts();

    // If 2FA is enabled, don't issue tokens yet — send an OTP instead
    if (user.is2FAEnabled) {
      await otpService.createAndSendOTP(user.email, 'LOGIN_2FA');

      await LoginHistory.create({
        user: user._id,
        email: user.email,
        ...meta,
        status: 'SUCCESS',
        reason: 'Password verified, awaiting 2FA OTP',
      });

      return res.status(200).json({
        success: true,
        message: '2FA is enabled. An OTP has been sent to your email to complete login.',
        data: { requires2FA: true, email: user.email },
      });
    }

    // No 2FA — issue tokens right away
    const { accessToken, refreshToken } = await issueTokens(user);
    setRefreshCookie(res, refreshToken);

    await LoginHistory.create({
      user: user._id,
      email: user.email,
      ...meta,
      status: 'SUCCESS',
    });

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: { user: user.toSafeObject(), accessToken },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Verify an OTP for EMAIL_VERIFICATION, PASSWORD_RESET, or LOGIN_2FA
// @route   POST /api/auth/verify-otp
// @access  Public
// ---------------------------------------------------------------------------
const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp, purpose } = req.body;
    
    const result = await otpService.verifyOTP(email, otp, purpose);
    if (!result.valid) {
      throw new AppError(result.message, 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+refreshToken');
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (purpose === 'EMAIL_VERIFICATION') {
      user.isVerified = true;
      await user.save();
      return res.status(200).json({
        success: true,
        message: 'Email verified successfully. You may now log in.',
      });
    }

    if (purpose === 'LOGIN_2FA') {
      const { accessToken, refreshToken } = await issueTokens(user);
      setRefreshCookie(res, refreshToken);

      return res.status(200).json({
        success: true,
        message: 'OTP verified. Login complete.',
        data: { user: user.toSafeObject(), accessToken },
      });
    }

    if (purpose === 'PASSWORD_RESET') {
      // Issue a short-lived, single-purpose reset token that must be
      // presented alongside the new password to /reset-password.
      const resetToken = jwt.sign({ id: user._id, purpose: 'PASSWORD_RESET' }, process.env.JWT_RESET_SECRET, {
        expiresIn: '10m',
      });

      return res.status(200).json({
        success: true,
        message: 'OTP verified. Use the reset token to set a new password.',
        data: { resetToken },
      });
    }

    throw new AppError('Unsupported OTP purpose.', 400);
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Request a password reset OTP
// @route   POST /api/auth/forgot-password
// @access  Public
// ---------------------------------------------------------------------------
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    // Respond with the same message whether or not the user exists,
    // to avoid leaking which emails are registered.
    if (user) {
      await otpService.createAndSendOTP(user.email, 'PASSWORD_RESET');
    }

    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset OTP has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Reset password using the resetToken issued after OTP verification
// @route   POST /api/auth/reset-password
// @access  Public
// ---------------------------------------------------------------------------
const resetPassword = async (req, res, next) => {
  try {
    const { email, resetToken, newPassword } = req.body;

    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_RESET_SECRET);
    } catch (err) {
      throw new AppError('Invalid or expired reset token. Please restart the password reset process.', 400);
    }

    if (decoded.purpose !== 'PASSWORD_RESET') {
      throw new AppError('Invalid reset token.', 400);
    }

    const user = await User.findOne({ _id: decoded.id, email: email.toLowerCase() }).select('+refreshToken');
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.password = newPassword;
    user.refreshToken = null; // force re-login on all devices
    await user.save();

    sendSecurityAlertEmail(
      user.email,
      'Your password was just changed. If you did not make this change, please contact support immediately.'
    ).catch((err) => console.error('Failed to send security alert email:', err.message));

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Log out the current user (revokes refresh token)
// @route   POST /api/auth/logout
// @access  Private
// ---------------------------------------------------------------------------
const logout = async (req, res, next) => {
  try {
    await revokeRefreshToken(req.user._id);
    clearRefreshCookie(res);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Issue a new access token using a valid refresh token
// @route   POST /api/auth/refresh-token
// @access  Public (requires refresh token cookie or body)
// ---------------------------------------------------------------------------
const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      throw new AppError('No refresh token provided.', 401);
    }

    const result = await verifyAndRotateRefreshToken(token);
    if (!result.valid) {
      clearRefreshCookie(res);
      throw new AppError(result.message, 401);
    }

    setRefreshCookie(res, result.tokens.refreshToken);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully.',
      data: { accessToken: result.tokens.accessToken },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Enable Two-Factor Authentication for the logged-in user
// @route   POST /api/auth/2fa/enable
// @access  Private
// ---------------------------------------------------------------------------
const enable2FA = async (req, res, next) => {
  try {
    const user = req.user;
    user.is2FAEnabled = true;
    await user.save();

    sendSecurityAlertEmail(user.email, 'Two-Factor Authentication (2FA) has been enabled on your account.').catch(
      (err) => console.error('Failed to send security alert email:', err.message)
    );

    res.status(200).json({
      success: true,
      message: 'Two-factor authentication has been enabled.',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Disable Two-Factor Authentication for the logged-in user
// @route   POST /api/auth/2fa/disable
// @access  Private
// ---------------------------------------------------------------------------
const disable2FA = async (req, res, next) => {
  try {
    const user = req.user;
    user.is2FAEnabled = false;
    await user.save();

    sendSecurityAlertEmail(user.email, 'Two-Factor Authentication (2FA) has been disabled on your account.').catch(
      (err) => console.error('Failed to send security alert email:', err.message)
    );

    res.status(200).json({
      success: true,
      message: 'Two-factor authentication has been disabled.',
    });
  } catch (error) {
    next(error);
  }
};



module.exports = {
  register,
  login,
  verifyOtp,
  forgotPassword,
  resetPassword,
  logout,
  refreshToken,
  enable2FA,
  disable2FA,
};
