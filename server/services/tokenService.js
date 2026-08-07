const jwt = require('jsonwebtoken');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const User = require('../models/User');

/**
 * Issues a fresh access + refresh token pair for a user,
 * persists the refresh token on the user document (so it can
 * be revoked on logout / rotated on refresh), and returns both tokens.
 */
const issueTokens = async (user) => {
  const payload = { id: user._id.toString(), role: user.role };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken({ id: user._id.toString() });

  user.refreshToken = refreshToken;
  await user.save();

  return { accessToken, refreshToken };
};

/**
 * Verifies a refresh token's signature/expiry and confirms it
 * matches the token currently stored for that user (allows
 * server-side revocation on logout).
 */
const verifyAndRotateRefreshToken = async (token) => {
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    return { valid: false, message: 'Invalid or expired refresh token' };
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    return { valid: false, message: 'Refresh token has been revoked' };
  }

  const tokens = await issueTokens(user);
  return { valid: true, user, tokens };
};

/**
 * Clears a user's stored refresh token (used on logout).
 */
const revokeRefreshToken = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

const setRefreshCookie = (res, refreshToken) => {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
};

module.exports = {
  issueTokens,
  verifyAndRotateRefreshToken,
  revokeRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
};
