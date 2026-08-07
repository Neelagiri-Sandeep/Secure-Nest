const sendEmail = require('../utils/sendEmail');

/**
 * Base HTML wrapper used by every templated email so all
 * outgoing emails share consistent branding/styling.
 */
const baseTemplate = (title, bodyHtml) => `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px;">
    <h2 style="color: #111827;">${title}</h2>
    <div style="color: #374151; font-size: 15px; line-height: 1.6;">
      ${bodyHtml}
    </div>
    <hr style="margin-top: 32px; border: none; border-top: 1px solid #e5e7eb;" />
    <p style="font-size: 12px; color: #9ca3af;">This is an automated message from Secure Nest. Please do not reply.</p>
  </div>
`;

/**
 * Sends an OTP email for a given purpose (verification, password reset, 2FA).
 */
const sendOTPEmail = async (email, otp, purpose) => {
  const purposeText = {
    EMAIL_VERIFICATION: 'verify your email address',
    PASSWORD_RESET: 'reset your password',
    LOGIN_2FA: 'complete your login',
  };

  const subjectMap = {
    EMAIL_VERIFICATION: 'Verify your email - Secure Nest',
    PASSWORD_RESET: 'Password Reset OTP - Secure Nest',
    LOGIN_2FA: 'Your Login Verification Code - Secure Nest',
  };

  const html = baseTemplate(
    subjectMap[purpose] || 'Your OTP Code',
    `
      <p>Use the code below to ${purposeText[purpose] || 'continue'}:</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; background: #f3f4f6; padding: 16px; text-align: center; border-radius: 6px; margin: 16px 0;">
        ${otp}
      </div>
      <p>This code will expire in <strong>${process.env.OTP_EXPIRY_MINUTES || 10} minutes</strong>. If you did not request this, please ignore this email.</p>
    `
  );

  return sendEmail({
    to: email,
    subject: subjectMap[purpose] || 'Your OTP Code',
    html,
    text: `Your OTP code is ${otp}. It expires in ${process.env.OTP_EXPIRY_MINUTES || 10} minutes.`,
  });
};

/**
 * Sends a welcome email after successful registration.
 */
const sendWelcomeEmail = async (email, name) => {
  const html = baseTemplate(
    'Welcome to Secure Nest 🎉',
    `<p>Hi ${name},</p><p>Your account has been created successfully. We're glad to have you on board.</p>`
  );

  return sendEmail({
    to: email,
    subject: 'Welcome to Secure Nest',
    html,
    text: `Hi ${name}, your account has been created successfully.`,
  });
};

/**
 * Sends a security alert email, e.g. after a password change
 * or when 2FA settings are toggled.
 */
const sendSecurityAlertEmail = async (email, message) => {
  const html = baseTemplate(
    'Security Alert - Secure Nest',
    `<p>${message}</p><p>If this wasn't you, please contact support immediately and reset your password.</p>`
  );

  return sendEmail({
    to: email,
    subject: 'Security Alert - Secure Nest',
    html,
    text: message,
  });
};

module.exports = { sendOTPEmail, sendWelcomeEmail, sendSecurityAlertEmail };
