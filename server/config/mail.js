const nodemailer = require('nodemailer');

/**
 * Creates and exports a reusable Nodemailer transporter instance.
 * Configuration is pulled from environment variables so the same
 * code can work with Gmail, Mailtrap, SendGrid SMTP, etc.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify connection configuration on startup (non-blocking)
transporter.verify((error) => {
  if (error) {
    console.warn('⚠️  Nodemailer transporter verification failed:', error.message);
  } else {
    console.log('✅ Nodemailer is ready to send emails');
  }
});

module.exports = transporter;
