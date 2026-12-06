const jwt = require('jsonwebtoken');
const adminModel = require('../models/adminModel');
const { isTokenRevoked } = require('../services/tokenBlacklistService');

/**
 * Extracts a Bearer token from the Authorization header or `?token=` query parameter
 * (useful only for direct browser attachment downloads when needed).
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Protects admin-only endpoints by verifying the JWT and confirming the admin
 * account exists and the token has not been revoked via logout.
 */
async function authenticateAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    if (isTokenRevoked(token)) {
      return res.status(401).json({
        success: false,
        message: 'Session has expired or been logged out. Please log in again.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication configuration error.',
      });
    }

    const decoded = jwt.verify(token, secret);
    const admin = await adminModel.findById(decoded.adminId);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found or unauthorized.',
      });
    }

    req.admin = admin;
    req.token = token;
    req.tokenPayload = decoded;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }
}

/**
 * Optional authentication middleware: attaches `req.admin` if a valid token is
 * present, otherwise continues anonymously without failing.
 */
async function optionalAdminAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token || isTokenRevoked(token) || !process.env.JWT_SECRET) {
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await adminModel.findById(decoded.adminId);
    if (admin) {
      req.admin = admin;
    }
  } catch {
    // Ignore invalid tokens for optional public routes
  }
  return next();
}

module.exports = {
  authenticateAdmin,
  optionalAdminAuth,
};
