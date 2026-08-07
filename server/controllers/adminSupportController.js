const SupportMessage = require('../models/SupportMessage');

// ---------------------------------------------------------------------------
// @desc    View all support messages
// @route   GET /api/admin/support
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const getAllSupportMessages = async (req, res, next) => {
  try {
    const messages = await SupportMessage.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: {
        messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Mark support message as resolved
// @route   PATCH /api/admin/support/:id/resolve
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const resolveSupportMessage = async (req, res, next) => {
  try {
    const message = await SupportMessage.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Support message not found.",
      });
    }

    message.status = "Resolved";
    await message.save();

    const updatedMessage = await SupportMessage.findById(message._id)
      .populate("user", "name email");

    res.status(200).json({
      success: true,
      message: "Support message marked as resolved.",
      data: updatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Delete support message
// @route   DELETE /api/admin/support/:id
// @access  Private (Admin only)
// ---------------------------------------------------------------------------

const deleteSupportMessage = async (req, res, next) => {
  try {
    const message = await SupportMessage.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Support message not found.',
      });
    }

    await message.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Support message deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSupportMessages,resolveSupportMessage,deleteSupportMessage,
};