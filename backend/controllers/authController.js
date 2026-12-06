const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const adminModel = require('../models/adminModel');
const { revokeToken } = require('../services/tokenBlacklistService');

/**
 * POST /api/auth/login
 * Authenticates an authorized administrator using username or email and password.
 */
async function login(req, res, next) {
  try {
    const rawIdentifier =
      req.body.identifier ?? req.body.username ?? req.body.email ?? '';
    const identifier = String(rawIdentifier).trim();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/email and password are required.',
      });
    }

    const admin = await adminModel.findByUsernameOrEmail(identifier);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication configuration error.',
      });
    }

    const token = jwt.sign(
      {
        adminId: admin.admin_id,
        username: admin.username,
        email: admin.email,
      },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      admin: {
        admin_id: admin.admin_id,
        username: admin.username,
        email: admin.email,
        created_at: admin.created_at,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/logout
 * Revokes the current JWT token on the server.
 */
function logout(req, res) {
  if (req.token) {
    revokeToken(req.token, req.tokenPayload?.exp);
  }
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

/**
 * GET /api/auth/me
 * Returns the authenticated administrator profile.
 */
function getMe(req, res) {
  return res.status(200).json({
    success: true,
    admin: req.admin,
  });
}

module.exports = {
  login,
  logout,
  getMe,
};
