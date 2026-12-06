const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const {
  ALLOWED_FILE_EXTENSIONS,
  ALLOWED_MIME_TYPES,
} = require('../config/constants');
const { getUploadDir } = require('../services/storageService');

const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB) || 5;
const MAX_FILE_SIZE_BYTES = maxFileSizeMb * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, getUploadDir());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    cb(null, `notice-${uniqueSuffix}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidExt = ALLOWED_FILE_EXTENSIONS.includes(ext);
  const isValidMime = ALLOWED_MIME_TYPES.includes(file.mimetype);

  if (!isValidExt || !isValidMime) {
    const err = new Error(
      'Invalid file type. Only PDF, JPG, JPEG, and PNG files are allowed.'
    );
    err.statusCode = 400;
    return cb(err);
  }

  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

/**
 * Wraps multer single-file upload to return clean 400 JSON errors.
 */
function handleAttachmentUpload(req, res, next) {
  const singleUpload = upload.single('attachment');
  singleUpload(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: `File is too large. Maximum allowed size is ${maxFileSizeMb} MB.`,
        });
      }
      return res.status(400).json({
        success: false,
        message: `File upload error: ${err.message}`,
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || 'Invalid attachment upload.',
    });
  });
}

module.exports = {
  handleAttachmentUpload,
};
