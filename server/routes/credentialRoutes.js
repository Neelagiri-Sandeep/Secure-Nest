const express = require('express');
const router = express.Router();

const {
    addCredential,
    getCredentials,
    updateCredential,
    deleteCredential,
    searchCredentials,
  } = require('../controllers/credentialController');
const { protect } = require('../middleware/authMiddleware');

// All credential routes require login
router.use(protect);

// Add a new credential
router.post('/', addCredential);
router.get('/', getCredentials);
router.get('/search',searchCredentials);
router.put('/:id', updateCredential);
router.delete('/:id',deleteCredential);
module.exports = router;
