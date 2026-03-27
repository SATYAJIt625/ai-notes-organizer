/**
 * Auth Controller
 * Handles user registration and authentication
 */

const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/auth/signup
 * Register a new user
 */
const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 'An account with this email already exists.', 409);
    }

    // Create user (password hashing happens in model pre-save hook)
    const user = await User.create({ name, email, password });

    // Generate JWT token
    const token = generateToken(user._id);

    return sendSuccess(
      res,
      {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          preferences: user.preferences,
          createdAt: user.createdAt,
        },
      },
      'Account created successfully.',
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate an existing user
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and explicitly include password (select: false by default)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      // Generic message to prevent user enumeration
      return sendError(res, 'Invalid email or password.', 401);
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    // Generate JWT token
    const token = generateToken(user._id);

    return sendSuccess(
      res,
      {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          preferences: user.preferences,
          createdAt: user.createdAt,
        },
      },
      'Login successful.'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Get current authenticated user profile
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, { user: req.user }, 'User profile retrieved.');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/preferences
 * Update user preferences (theme, etc.)
 */
const updatePreferences = async (req, res, next) => {
  try {
    const { theme, defaultCategory } = req.body;

    const updates = {};
    if (theme) updates['preferences.theme'] = theme;
    if (defaultCategory) updates['preferences.defaultCategory'] = defaultCategory;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return sendSuccess(res, { user }, 'Preferences updated.');
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, getMe, updatePreferences };
