require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { testConnection } = require('./config/db');
const { ensureUploadDir } = require('./services/storageService');
const authRoutes = require('./routes/authRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/errorMiddleware');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Trust reverse proxy headers (Nginx / Ingress) for accurate client IP
app.set('trust proxy', 1);

// Ensure local upload directory exists before handling requests
ensureUploadDir();

// Security & CORS middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Attachments are served strictly through /api/notices/:id/attachment
// so draft, scheduled, and expired notices enforce admin authentication.

// Health check endpoint (useful for local checks and future container probes)
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    return res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
    });
  } catch {
    return res.status(503).json({
      success: false,
      status: 'degraded',
      database: 'disconnected',
    });
  }
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/notices', noticeRoutes);

// 404 & centralized error handlers
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await testConnection();
    console.log('MySQL database connection established.');
  } catch (err) {
    console.warn(
      'Warning: Could not verify MySQL connection at startup:',
      err.message
    );
  }

  app.listen(PORT, () => {
    console.log(`College Notice Board API listening on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
