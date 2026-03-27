/**
 * Request Validation Middleware
 * Uses express-validator for input sanitization and validation
 */

const { body, validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

/**
 * Process validation results and return errors if any
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return sendError(res, messages[0], 400, errors.array());
  }
  next();
};

// ─── Auth Validators ──────────────────────────────────────────────────────────

const signupValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  validate,
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),

  validate,
];

// ─── Note Validators ──────────────────────────────────────────────────────────

const createNoteValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('content')
    .trim()
    .notEmpty().withMessage('Content is required')
    .isLength({ min: 1, max: 50000 }).withMessage('Content must be 1–50,000 characters'),

  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Category cannot exceed 50 characters'),

  body('color')
    .optional()
    .isIn([null, 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'])
    .withMessage('Invalid color value'),

  validate,
];

const updateNoteValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('content')
    .optional()
    .trim()
    .notEmpty().withMessage('Content cannot be empty')
    .isLength({ max: 50000 }).withMessage('Content cannot exceed 50,000 characters'),

  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Category cannot exceed 50 characters'),

  body('isPinned')
    .optional()
    .isBoolean().withMessage('isPinned must be a boolean'),

  body('color')
    .optional({ nullable: true })
    .isIn([null, 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'])
    .withMessage('Invalid color value'),

  validate,
];

module.exports = {
  signupValidator,
  loginValidator,
  createNoteValidator,
  updateNoteValidator,
};
