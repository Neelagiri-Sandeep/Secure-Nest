const OTP = require('../models/OTP');
const generateOTP = require('../utils/generateOTP');
const { sendOTPEmail } = require('./emailService');

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 10;
const MAX_OTP_ATTEMPTS = 5;

/**
 * Creates a new OTP for the given email + purpose, removing any
 * previous unused OTPs of the same purpose, then emails it out.
 *
 * @param {string} email
 * @param {'EMAIL_VERIFICATION'|'PASSWORD_RESET'|'LOGIN_2FA'} purpose
 * @returns {Promise<void>}
 */
const createAndSendOTP = async (email, purpose) => {

  await OTP.deleteMany({
    email: email.toLowerCase(),
    purpose,
  });


  const otpCode = generateOTP();

  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  );

  await OTP.create({
    email: email.toLowerCase(),
    otp: otpCode,
    purpose,
    expiresAt,
  });

  await sendOTPEmail(email, otpCode, purpose);
};

/**
 * Verifies a submitted OTP against the stored record.
 * Deletes the OTP record once it has been successfully verified
 * (or once it has exceeded max attempts) so it can't be reused.
 *
 * @returns {Promise<{ valid: boolean, message: string }>}
 */
const verifyOTP = async (email, otp, purpose) => {
  

  const record = await OTP.findOne({
    email: email.toLowerCase(),
    purpose,
  });


  if (!record) {
    return { valid: false, message: "OTP not found or has expired. Please request a new one." };
  }

  

  if (record.expiresAt < new Date()) {
    await OTP.deleteOne({ _id: record._id });
    return { valid: false, message: "OTP has expired. Please request a new one." };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await OTP.deleteOne({ _id: record._id });
    return { valid: false, message: "Too many incorrect attempts. Please request a new OTP." };
  }

  if (record.otp !== otp) {
    record.attempts += 1;
    await record.save();
    return { valid: false, message: "Invalid OTP. Please try again." };
  }


  await OTP.deleteOne({ _id: record._id });

  return { valid: true, message: "OTP verified successfully." };
};

module.exports = { createAndSendOTP, verifyOTP };
