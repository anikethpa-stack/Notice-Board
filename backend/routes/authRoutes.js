const express = require('express');
const authController = require('../controllers/authController');
const { authenticateAdmin } = require('../middleware/authMiddleware');
const { createRateLimiter } = require('../middleware/rateLimitMiddleware');

const router = express.Router();

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  message: 'Too many login attempts. Please wait 15 minutes and try again.',
});

// Public admin login endpoint (no public registration route exists)
router.post('/login', loginRateLimiter, authController.login);

// Protected authentication endpoints
router.post('/logout', authenticateAdmin, authController.logout);
router.get('/me', authenticateAdmin, authController.getMe);

module.exports = router;
