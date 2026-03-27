/**
 * Note Model
 * Core data model for AI-enhanced notes
 */

const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      maxlength: [50000, 'Content cannot exceed 50,000 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 10,
        message: 'A note can have at most 10 tags',
      },
    },
    summary: {
      type: String,
      default: null,
      maxlength: [2000, 'Summary cannot exceed 2000 characters'],
    },
    aiGenerated: {
      // Tracks which AI fields have been generated to avoid redundant API calls
      tags: { type: Boolean, default: false },
      summary: { type: Boolean, default: false },
      title: { type: Boolean, default: false },
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    color: {
      // Optional visual color label for the note card
      type: String,
      default: null,
      enum: [null, 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// ─── Text Search Index ─────────────────────────────────────────────────────────
// Enables MongoDB full-text search across title, content, tags
noteSchema.index(
  { title: 'text', content: 'text', tags: 'text', category: 'text' },
  {
    weights: { title: 10, tags: 5, content: 1 },
    name: 'notes_text_index',
  }
);

// ─── Compound Index for User + Sort ───────────────────────────────────────────
noteSchema.index({ user: 1, createdAt: -1 });
noteSchema.index({ user: 1, isPinned: -1, updatedAt: -1 });

const Note = mongoose.model('Note', noteSchema);
module.exports = Note;
