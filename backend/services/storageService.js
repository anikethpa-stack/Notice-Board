const fs = require('fs');
const path = require('path');

/**
 * Storage abstraction layer for uploaded attachments.
 * Keeps file storage isolated from controllers so local disk storage
 * can later be swapped for container volumes or object storage.
 */

const UPLOAD_ROOT = path.resolve(
  __dirname,
  '..',
  process.env.UPLOAD_DIR || 'uploads'
);

/**
 * Ensures the configured upload directory exists.
 */
function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_ROOT)) {
    fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  }
  return UPLOAD_ROOT;
}

/**
 * Returns the absolute path to the upload directory.
 */
function getUploadDir() {
  return ensureUploadDir();
}

/**
 * Resolves a stored filename to a safe absolute path inside UPLOAD_ROOT.
 * Prevents directory traversal attacks by stripping directories with basename
 * and verifying the resolved path stays inside UPLOAD_ROOT.
 *
 * @param {string} storedName
 * @returns {string|null}
 */
function resolveSafeFilePath(storedName) {
  if (!storedName || typeof storedName !== 'string') {
    return null;
  }

  const safeName = path.basename(storedName.trim());
  if (!safeName || safeName === '.' || safeName === '..') {
    return null;
  }

  const root = ensureUploadDir();
  const resolved = path.resolve(root, safeName);

  if (!resolved.startsWith(root + path.sep)) {
    return null;
  }

  return resolved;
}

/**
 * Deletes an uploaded file if it exists on disk.
 *
 * @param {string|null|undefined} storedName
 */
async function deleteFileIfExists(storedName) {
  const safePath = resolveSafeFilePath(storedName);
  if (!safePath) return;

  try {
    await fs.promises.unlink(safePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }
}

module.exports = {
  ensureUploadDir,
  getUploadDir,
  resolveSafeFilePath,
  deleteFileIfExists,
};
