const nodemailer = require('nodemailer');

/**
 * Creates and exports a reusable Nodemailer transporter instance.
 * Configuration is pulled from environment variables so the same
 * code can work with Gmail, Mailtrap, SendGrid SMTP, etc.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 30000,
});

/* Verify connection configuration on startup (non-blocking)
transporter.verify((error) => {
  if (error) {
    console.warn('⚠️  Nodemailer transporter verification failed:', error.message);
  } else {
    console.log('✅ Nodemailer is ready to send emails');
  }
});*/

module.exports = transporter;
