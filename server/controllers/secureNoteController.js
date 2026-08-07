const SecureNote = require('../models/SecureNote');
const { encrypt, decrypt } = require('../utils/encryption');

// ---------------------------------------------------------------------------
// Add Secure Note
// ---------------------------------------------------------------------------
const addSecureNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    const note = await SecureNote.create({
      owner: req.user._id,
      title,
      content: encrypt(content),
    });

    res.status(201).json({
      success: true,
      message: "Secure note added successfully.",
      data: {
        note: {
          ...note.toObject(),
          content: decrypt(note.content),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// View Secure Notes
// ---------------------------------------------------------------------------
const getSecureNotes = async (req, res, next) => {
  try {
    const notes = await SecureNote.find({
      owner: req.user._id,
    });

    const decryptedNotes = notes.map((note) => ({
      ...note.toObject(),
      content: decrypt(note.content),
    }));

    res.status(200).json({
      success: true,
      count: decryptedNotes.length,
      data: {
        notes: decryptedNotes,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// Update Secure Note
// ---------------------------------------------------------------------------
const updateSecureNote = async (req, res, next) => {
  try {
    const note = await SecureNote.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Secure note not found.',
      });
    }

    if (req.body.title) {
      note.title = req.body.title;
    }

    if (req.body.content) {
      note.content = encrypt(req.body.content);
    }

    await note.save();

    res.status(200).json({
      success: true,
      message: 'Secure note updated successfully.',
      data: {
        note: {
          ...note.toObject(),
          content: decrypt(note.content),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// Delete Secure Note
// ---------------------------------------------------------------------------
const deleteSecureNote = async (req, res, next) => {
  try {
    const note = await SecureNote.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Secure note not found.',
      });
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Secure note deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// Search Secure Notes
// @route GET /api/secure-notes/search?q=recovery
// ---------------------------------------------------------------------------
const searchSecureNotes = async (req, res, next) => {
  try {
    const { q } = req.query;

    const notes = await SecureNote.find({
      owner: req.user._id,
      title: { $regex: q, $options: 'i' },
    });

    const decryptedNotes = notes.map((note) => ({
      ...note.toObject(),
      content: decrypt(note.content),
    }));

    res.status(200).json({
      success: true,
      count: decryptedNotes.length,
      data: {
        notes: decryptedNotes,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addSecureNote,
  getSecureNotes,
  updateSecureNote,
  deleteSecureNote,
  searchSecureNotes,
};