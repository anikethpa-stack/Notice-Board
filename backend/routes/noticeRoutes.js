const express = require('express');
const noticeController = require('../controllers/noticeController');
const {
  authenticateAdmin,
  optionalAdminAuth,
} = require('../middleware/authMiddleware');
const { handleAttachmentUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public portal endpoints (read-only; published & non-expired notices only)
router.get('/', noticeController.getAllPublicNotices);
router.get('/student', noticeController.getStudentNotices);
router.get('/teacher', noticeController.getTeacherNotices);

// Admin management read endpoints (placed before /:id to avoid route collision)
router.get('/admin/all', authenticateAdmin, noticeController.getAdminNotices);
router.get('/admin/stats', authenticateAdmin, noticeController.getAdminStats);
router.get('/admin/:id', authenticateAdmin, noticeController.getAdminNoticeById);

// Public single-notice & attachment endpoints
router.get('/:id', noticeController.getPublicNoticeById);
router.get(
  '/:id/attachment',
  optionalAdminAuth,
  noticeController.getNoticeAttachment
);

// Admin write endpoints (JWT protected)
router.post(
  '/',
  authenticateAdmin,
  handleAttachmentUpload,
  noticeController.createNotice
);
router.put(
  '/:id',
  authenticateAdmin,
  handleAttachmentUpload,
  noticeController.updateNotice
);
router.delete('/:id', authenticateAdmin, noticeController.deleteNotice);
router.patch(
  '/:id/publish',
  authenticateAdmin,
  noticeController.togglePublishStatus
);
router.patch('/:id/pin', authenticateAdmin, noticeController.togglePinStatus);

module.exports = router;
