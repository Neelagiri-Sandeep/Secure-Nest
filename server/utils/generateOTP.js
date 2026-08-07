const crypto = require('crypto');

/**
 * Generates a secure, cryptographically random 6-digit OTP.
 * Uses crypto.randomInt for better randomness guarantees than Math.random.
 * @returns {string} a 6 digit numeric OTP as a string (e.g. "042913")
 */
const generateOTP = () => {
  const otp = crypto.randomInt(0, 1000000); // 0 - 999999
  return otp.toString().padStart(6, '0');
};

module.exports = generateOTP;
