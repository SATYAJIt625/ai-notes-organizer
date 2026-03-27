/**
 * Auth Routes
 * POST /api/auth/signup
 * POST /api/auth/login
 * GET  /api/auth/me
 * PUT  /api/auth/preferences
 */

const express = require('express');
const router = express.Router();

const { signup, login, getMe, updatePreferences } = require('../controllers/authController');
const { signupValidator, loginValidator } = require('../middleware/validators');
const authenticate = require('../middleware/authenticate');

// Public routes
router.post('/signup', signupValidator, signup);
router.post('/login', loginValidator, login);

// Protected routes
router.get('/me', authenticate, getMe);
router.put('/preferences', authenticate, updatePreferences);

module.exports = router;
