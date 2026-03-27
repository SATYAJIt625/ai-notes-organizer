/**
 * Notes Routes
 * All routes are protected (require authentication)
 *
 * GET    /api/notes              - Get all notes (with pagination/filters)
 * GET    /api/notes/search       - Smart search
 * GET    /api/notes/categories   - Get all unique categories
 * GET    /api/notes/:id          - Get single note
 * POST   /api/notes              - Create note (triggers AI)
 * PUT    /api/notes/:id          - Update note
 * DELETE /api/notes/:id          - Delete note
 * POST   /api/notes/:id/regenerate - Re-run AI for a note
 */

const express = require('express');
const router = express.Router();

const {
  getNotes,
  searchNotes,
  getCategories,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  regenerateAI,
} = require('../controllers/notesController');

const authenticate = require('../middleware/authenticate');
const { createNoteValidator, updateNoteValidator } = require('../middleware/validators');

// All notes routes require auth
router.use(authenticate);

// Special routes (must come before /:id to avoid conflict)
router.get('/search', searchNotes);
router.get('/categories', getCategories);

// CRUD routes
router.get('/', getNotes);
router.post('/', createNoteValidator, createNote);
router.get('/:id', getNoteById);
router.put('/:id', updateNoteValidator, updateNote);
router.delete('/:id', deleteNote);

// AI actions
router.post('/:id/regenerate', regenerateAI);

module.exports = router;
