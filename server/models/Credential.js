const mongoose = require('mongoose');

const credentialSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    websiteName: {
      type: String,
      required: true,
      trim: true,
    },

    websiteUrl: {
      type: String,
      trim: true,
    },

    username: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      enum: ['Social', 'Work', 'Banking', 'Shopping', 'Education', 'Other'],
      default: 'Other',
    },

    favorite: {
      type: Boolean,
      default: false,
    },

    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Credential', credentialSchema);