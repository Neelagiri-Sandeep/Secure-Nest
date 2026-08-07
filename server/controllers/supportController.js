const SupportMessage = require('../models/SupportMessage');

// ---------------------------------------------------------------------------
// @desc    Send a support message
// @route   POST /api/support
// @access  Private
// ---------------------------------------------------------------------------

const sendSupportMessage = async (req, res, next) => {
  try {
    const { subject, message } = req.body;

    const supportMessage = await SupportMessage.create({
      user: req.user._id,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Support message sent successfully.',
      data: {
        supportMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getSupportMessages = async (req, res, next) => {
  try {
    const tickets = await SupportMessage.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        tickets,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendSupportMessage,
  getSupportMessages,
};