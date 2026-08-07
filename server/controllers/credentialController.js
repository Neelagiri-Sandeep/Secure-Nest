const Credential = require('../models/Credential');
const { encrypt, decrypt } = require('../utils/encryption');

// ---------------------------------------------------------------------------
// @desc    Add a new credential
// @route   POST /api/credentials
// @access  Private
// ---------------------------------------------------------------------------

const addCredential = async (req, res, next) => {
  try {
    const {
      websiteName,
      websiteUrl,
      username,
      password,
      category,
      favorite,
      notes,
    } = req.body;

    const credential = await Credential.create({
      owner: req.user._id,
      websiteName,
      websiteUrl,
      username,
      password: encrypt(password),
      category,
      favorite,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Credential added successfully.',
      data: {
        credential: {
          ...credential.toObject(),
          password: decrypt(credential.password),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Get all credentials of the logged-in user
// @route   GET /api/credentials
// @access  Private
// ---------------------------------------------------------------------------

const getCredentials = async (req, res, next) => {
  try {
    const credentials = await Credential.find({
      owner: req.user._id,
    });

    const decryptedCredentials = credentials.map((credential) => ({
      ...credential.toObject(),
      password: decrypt(credential.password),
    }));

    res.status(200).json({
      success: true,
      count: decryptedCredentials.length,
      data: {
        credentials: decryptedCredentials,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Update a credential
// @route   PUT /api/credentials/:id
// @access  Private
// ---------------------------------------------------------------------------

const updateCredential = async (req, res, next) => {
  try {
    const credential = await Credential.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!credential) {
      return res.status(404).json({
        success: false,
        message: 'Credential not found.',
      });
    }

    credential.websiteName =
      req.body.websiteName || credential.websiteName;

    credential.websiteUrl =
      req.body.websiteUrl || credential.websiteUrl;

    credential.username =
      req.body.username || credential.username;

    credential.category =
      req.body.category || credential.category;

    credential.favorite =
      req.body.favorite ?? credential.favorite;

    credential.notes =
      req.body.notes || credential.notes;

    if (req.body.password) {
      credential.password = encrypt(req.body.password);
    }

    await credential.save();

    res.status(200).json({
      success: true,
      message: 'Credential updated successfully.',
      data: {
        credential: {
          ...credential.toObject(),
          password: decrypt(credential.password),
        },
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Delete a credential
// @route   DELETE /api/credentials/:id
// @access  Private
// ---------------------------------------------------------------------------

const deleteCredential = async (req, res, next) => {
  try {
    const credential = await Credential.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!credential) {
      return res.status(404).json({
        success: false,
        message: 'Credential not found.',
      });
    }

    await credential.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Credential deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Search credentials
// @route   GET /api/credentials/search?q=google
// @access  Private
// ---------------------------------------------------------------------------

const searchCredentials = async (req, res, next) => {
  try {
    const { q } = req.query;

    const credentials = await Credential.find({
      owner: req.user._id,
      $or: [
        { websiteName: { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } },
        { websiteUrl: { $regex: q, $options: 'i' } },
      ],
    });

    const decryptedCredentials = credentials.map((credential) => ({
      ...credential.toObject(),
      password: decrypt(credential.password),
    }));

    res.status(200).json({
      success: true,
      count: decryptedCredentials.length,
      data: {
        credentials: decryptedCredentials,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
    addCredential,
    getCredentials,
    updateCredential,
    deleteCredential,
    searchCredentials,
  };