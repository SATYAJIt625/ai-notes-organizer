/**
 * Notes Controller
 * CRUD operations with integrated AI features (tagging, summarization, smart search)
 */

const Note = require('../models/Note');
const groqService = require('../services/groqService');
const { sendSuccess, sendError } = require('../utils/response');

// ─── Helper: Trigger AI enrichment in background ──────────────────────────────
/**
 * Asynchronously generate AI tags and summary for a note
 * Updates the note in DB when complete. Non-blocking.
 */
const enrichNoteWithAI = async (noteId, noteData) => {
  try {
    const updates = {};
    const aiGenerated = {};

    // Run tag generation and summarization in parallel
    const [tags, summary] = await Promise.allSettled([
      groqService.generateTags(noteData),
      groqService.summarizeNote(noteData),
    ]);

    if (tags.status === 'fulfilled' && tags.value?.length > 0) {
      updates.tags = tags.value;
      aiGenerated.tags = true;
    }

    if (summary.status === 'fulfilled' && summary.value) {
      updates.summary = summary.value;
      aiGenerated.summary = true;
    }

    if (Object.keys(updates).length > 0) {
      updates.aiGenerated = aiGenerated;
      await Note.findByIdAndUpdate(noteId, { $set: updates });
      console.log(`✅ AI enrichment complete for note: ${noteId}`);
    }
  } catch (error) {
    console.error(`⚠️  AI enrichment failed for note ${noteId}:`, error.message);
    // Non-fatal: note was still created successfully
  }
};

// ─── GET /api/notes ───────────────────────────────────────────────────────────
/**
 * Get all notes for the authenticated user
 * Supports filtering by category, sorting, and pagination
 */
const getNotes = async (req, res, next) => {
  try {
    const {
      category,
      page = 1,
      limit = 20,
      sortBy = 'updatedAt',
      order = 'desc',
      pinned,
    } = req.query;

    const query = { user: req.user._id };

    // Optional category filter
    if (category) query.category = category;

    // Optional pinned filter
    if (pinned !== undefined) query.isPinned = pinned === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'asc' ? 1 : -1;

    // Sort: pinned notes always first, then by requested field
    const sort = { isPinned: -1, [sortBy]: sortOrder };

    const [notes, total] = await Promise.all([
      Note.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Note.countDocuments(query),
    ]);

    return sendSuccess(res, {
      notes,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/notes/search ────────────────────────────────────────────────────
/**
 * Smart search across notes
 * Mode 'basic': MongoDB text search
 * Mode 'ai': Groq-powered relevance ranking
 */
const searchNotes = async (req, res, next) => {
  try {
    const { q, mode = 'basic', limit = 20 } = req.query;

    if (!q || q.trim().length === 0) {
      return sendError(res, 'Search query is required.', 400);
    }

    const query = q.trim();

    if (mode === 'ai') {
      // ── AI-powered search ────────────────────────────────────────────────────
      // Step 1: Get candidate notes via basic text search (broad net)
      const candidates = await Note.find({
        user: req.user._id,
        $text: { $search: query },
      })
        .limit(50) // Get up to 50 candidates for AI to rank
        .lean();

      // Also get recent notes if few text matches
      if (candidates.length < 10) {
        const recent = await Note.find({ user: req.user._id })
          .sort({ updatedAt: -1 })
          .limit(30)
          .lean();

        // Merge without duplicates
        const candidateIds = new Set(candidates.map((n) => n._id.toString()));
        const merged = [
          ...candidates,
          ...recent.filter((n) => !candidateIds.has(n._id.toString())),
        ];

        // Use AI to rank
        const ranked = await groqService.rankNotes(query, merged);
        return sendSuccess(res, {
          notes: ranked.slice(0, parseInt(limit)),
          mode: 'ai',
          total: ranked.length,
        });
      }

      // Rank candidates with AI
      const ranked = await groqService.rankNotes(query, candidates);
      return sendSuccess(res, {
        notes: ranked.slice(0, parseInt(limit)),
        mode: 'ai',
        total: ranked.length,
      });

    } else {
      // ── Basic MongoDB text search ────────────────────────────────────────────
      const notes = await Note.find({
        user: req.user._id,
        $text: { $search: query },
      })
        .sort({ score: { $meta: 'textScore' }, updatedAt: -1 })
        .limit(parseInt(limit))
        .lean();

      // Fallback: regex search if text search returns nothing
      if (notes.length === 0) {
        const regexNotes = await Note.find({
          user: req.user._id,
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { content: { $regex: query, $options: 'i' } },
            { tags: { $in: [new RegExp(query, 'i')] } },
            { category: { $regex: query, $options: 'i' } },
          ],
        })
          .sort({ updatedAt: -1 })
          .limit(parseInt(limit))
          .lean();

        return sendSuccess(res, {
          notes: regexNotes,
          mode: 'basic-regex',
          total: regexNotes.length,
        });
      }

      return sendSuccess(res, { notes, mode: 'basic', total: notes.length });
    }
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/notes/categories ────────────────────────────────────────────────
/**
 * Get all unique categories for the authenticated user
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await Note.distinct('category', { user: req.user._id });
    return sendSuccess(res, { categories: categories.filter(Boolean).sort() });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/notes/:id ───────────────────────────────────────────────────────
/**
 * Get a single note by ID
 */
const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return sendError(res, 'Note not found.', 404);
    }

    return sendSuccess(res, { note });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/notes ──────────────────────────────────────────────────────────
/**
 * Create a new note
 * Triggers async AI enrichment (tags + summary) after creation
 */
const createNote = async (req, res, next) => {
  try {
    const { title, content, category, color, tags: manualTags } = req.body;

    // Create the note immediately (don't wait for AI)
    const note = await Note.create({
      user: req.user._id,
      title,
      content,
      category: category || 'General',
      color: color || null,
      tags: manualTags || [],
    });

    // Send response immediately
    const response = sendSuccess(
      res,
      { note },
      'Note created. AI is generating tags and summary...',
      201
    );

    // Trigger AI enrichment asynchronously (non-blocking)
    enrichNoteWithAI(note._id, { title, content, category })
      .catch((err) => console.error('Background AI enrichment error:', err));

    return response;
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/notes/:id ───────────────────────────────────────────────────────
/**
 * Update an existing note
 * Re-triggers AI if content changed significantly
 */
const updateNote = async (req, res, next) => {
  try {
    const { title, content, category, tags, isPinned, color } = req.body;

    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return sendError(res, 'Note not found.', 404);
    }

    // Track if content changed (triggers AI re-enrichment)
    const contentChanged =
      (content && content !== note.content) ||
      (title && title !== note.title);

    // Apply updates
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (category !== undefined) note.category = category;
    if (tags !== undefined) note.tags = tags;
    if (isPinned !== undefined) note.isPinned = isPinned;
    if (color !== undefined) note.color = color;

    // Reset AI cache if content changed
    if (contentChanged) {
      note.aiGenerated = { tags: false, summary: false };
      note.summary = null;
    }

    await note.save();

    const response = sendSuccess(res, { note }, 'Note updated.');

    // Re-enrich with AI if content changed
    if (contentChanged) {
      enrichNoteWithAI(note._id, {
        title: note.title,
        content: note.content,
        category: note.category,
      }).catch((err) => console.error('Background AI re-enrichment error:', err));
    }

    return response;
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/notes/:id ────────────────────────────────────────────────────
/**
 * Delete a note permanently
 */
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return sendError(res, 'Note not found.', 404);
    }

    return sendSuccess(res, {}, 'Note deleted successfully.');
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/notes/:id/regenerate ──────────────────────────────────────────
/**
 * Manually trigger AI regeneration for a specific note
 */
const regenerateAI = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return sendError(res, 'Note not found.', 404);
    }

    // Run AI enrichment and wait for it this time
    const [tags, summary] = await Promise.allSettled([
      groqService.generateTags(note),
      groqService.summarizeNote(note),
    ]);

    const updates = { aiGenerated: {} };

    if (tags.status === 'fulfilled' && tags.value?.length > 0) {
      updates.tags = tags.value;
      updates.aiGenerated.tags = true;
    }

    if (summary.status === 'fulfilled' && summary.value) {
      updates.summary = summary.value;
      updates.aiGenerated.summary = true;
    }

    const updatedNote = await Note.findByIdAndUpdate(
      note._id,
      { $set: updates },
      { new: true }
    );

    return sendSuccess(res, { note: updatedNote }, 'AI content regenerated.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotes,
  searchNotes,
  getCategories,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  regenerateAI,
};
