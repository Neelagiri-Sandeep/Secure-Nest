const transporter = require('../config/mail');

/**
 * Low-level utility that sends an email via the configured
 * Nodemailer transporter. Higher-level templating lives in
 * services/emailService.js.
 *
 * @param {Object} options
 * @param {string} options.to - recipient email address
 * @param {string} options.subject - email subject line
 * @param {string} options.html - HTML body content
 * @param {string} [options.text] - plaintext fallback
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const mailOptions = {
    from: `"${process.env.EMAIL_FROM_NAME || 'Secure Nest'}" <${process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    text: text || undefined,
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

module.exports = sendEmail;
