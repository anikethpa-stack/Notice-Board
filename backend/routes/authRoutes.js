const express = require('express');
const authController = require('../controllers/authController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public admin login endpoint (no public registration route exists)
router.post('/login', authController.login);

// Protected authentication endpoints
router.post('/logout', authenticateAdmin, authController.logout);
router.get('/me', authenticateAdmin, authController.getMe);

module.exports = router;
