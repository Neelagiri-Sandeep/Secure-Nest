const express = require('express');
const router = express.Router();

const {
  addSecureNote,
  getSecureNotes,
  updateSecureNote,
  deleteSecureNote,
  searchSecureNotes,
} = require('../controllers/secureNoteController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', addSecureNote);
router.get('/', getSecureNotes);
router.get('/search',searchSecureNotes);
router.put('/:id',updateSecureNote);
router.delete('/:id',deleteSecureNote);

module.exports = router;