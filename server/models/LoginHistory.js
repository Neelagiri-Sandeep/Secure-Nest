const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // may be null if the email doesn't match any user
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    ipAddress: {
      type: String,
      default: 'unknown',
    },
    device: {
      type: String,
      default: 'unknown',
    },
    browser: {
      type: String,
      default: 'unknown',
    },
    loginTime: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILURE'],
      required: true,
    },
    reason: {
      type: String,
      default: null, // e.g. "Invalid password", "Account locked"
    },
  },
  {
    timestamps: true,
  }
);

loginHistorySchema.index({ user: 1, loginTime: -1 });

module.exports = mongoose.model('LoginHistory', loginHistorySchema);
