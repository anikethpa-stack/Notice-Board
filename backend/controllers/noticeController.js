const fs = require('fs');
const path = require('path');
const {
  NOTICE_CATEGORIES,
  NOTICE_AUDIENCES,
  ACCEPTED_NOTICE_DEPARTMENTS,
  NOTICE_STATUSES,
} = require('../config/constants');
const noticeModel = require('../models/noticeModel');
const storageService = require('../services/storageService');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value) {
  if (!value || !DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function parseBooleanFlag(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    return ['true', '1', 'yes', 'on'].includes(value.trim().toLowerCase());
  }
  return false;
}

function formatNoticeResponse(notice) {
  if (!notice) return null;
  const safeFilename = notice.attachment_path
    ? path.basename(notice.attachment_path)
    : null;
  return {
    ...notice,
    is_pinned: Boolean(notice.is_pinned),
    attachment_name: safeFilename,
    attachment_url: safeFilename
      ? `/api/notices/${notice.notice_id}/attachment`
      : null,
    download_url: safeFilename
      ? `/api/notices/${notice.notice_id}/attachment?download=1`
      : null,
  };
}

function validateNoticePayload(body) {
  const errors = [];

  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  const category = String(body.category || '').trim();
  const audience = String(body.audience || 'Everyone').trim();
  const department = String(body.department || 'MCA (All Semesters)').trim();
  const publishDate = String(body.publish_date || '').trim();
  const expiryDate = String(body.expiry_date || '').trim();
  const status = String(body.status || 'draft').trim().toLowerCase();
  const isPinned = parseBooleanFlag(body.is_pinned);

  if (!title || title.length < 3 || title.length > 255) {
    errors.push('Title is required and must be between 3 and 255 characters.');
  }

  if (!description || description.length < 10) {
    errors.push('Description is required and must be at least 10 characters.');
  }

  if (!NOTICE_CATEGORIES.includes(category)) {
    errors.push('Please select a valid notice category.');
  }

  if (!NOTICE_AUDIENCES.includes(audience)) {
    errors.push('Please select a valid target audience.');
  }

  if (!ACCEPTED_NOTICE_DEPARTMENTS.includes(department)) {
    errors.push('Please select a valid department or MCA track.');
  }

  if (!isValidIsoDate(publishDate)) {
    errors.push('Publish date must be a valid date (YYYY-MM-DD).');
  }

  if (!isValidIsoDate(expiryDate)) {
    errors.push('Expiry date must be a valid date (YYYY-MM-DD).');
  }

  if (
    isValidIsoDate(publishDate) &&
    isValidIsoDate(expiryDate) &&
    expiryDate < publishDate
  ) {
    errors.push('Expiry date cannot be earlier than the publish date.');
  }

  if (!NOTICE_STATUSES.includes(status)) {
    errors.push('Status must be either "draft" or "published".');
  }

  return {
    errors,
    data: {
      title,
      description,
      category,
      audience,
      department,
      publishDate,
      expiryDate,
      status,
      isPinned,
    },
  };
}

function parsePositiveInt(value) {
  const num = Number.parseInt(value, 10);
  return Number.isInteger(num) && num > 0 ? num : null;
}

/**
 * GET /api/notices
 * Public endpoint returning all active, published, non-expired notices.
 */
async function getAllPublicNotices(req, res, next) {
  try {
    const { category, department, search, pinned, page, limit } = req.query;
    const result = await noticeModel.findPublicNotices({
      audiences: ['Students', 'Teachers', 'Everyone'],
      category,
      department,
      search,
      pinnedOnly: parseBooleanFlag(pinned),
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      notices: result.notices.map(formatNoticeResponse),
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/student
 * Public endpoint returning published, active notices for Students and Everyone.
 */
async function getStudentNotices(req, res, next) {
  try {
    const { category, department, search, pinned, page, limit } = req.query;
    const result = await noticeModel.findPublicNotices({
      audiences: ['Students', 'Everyone'],
      category,
      department,
      search,
      pinnedOnly: parseBooleanFlag(pinned),
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      notices: result.notices.map(formatNoticeResponse),
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/teacher
 * Public endpoint returning published, active notices for Teachers and Everyone.
 */
async function getTeacherNotices(req, res, next) {
  try {
    const { category, department, search, pinned, page, limit } = req.query;
    const result = await noticeModel.findPublicNotices({
      audiences: ['Teachers', 'Everyone'],
      category,
      department,
      search,
      pinnedOnly: parseBooleanFlag(pinned),
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      notices: result.notices.map(formatNoticeResponse),
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/:id
 * Public endpoint returning a single notice only if published and active.
 */
async function getPublicNoticeById(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const notice = await noticeModel.findPublicNoticeById(noticeId);
    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found or no longer active.',
      });
    }

    return res.status(200).json({
      success: true,
      notice: formatNoticeResponse(notice),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/:id/attachment
 * Safely streams or downloads a notice attachment.
 * Draft/expired attachments require valid admin authentication.
 */
async function getNoticeAttachment(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const notice = req.admin
      ? await noticeModel.findAdminNoticeById(noticeId)
      : await noticeModel.findPublicNoticeById(noticeId);

    if (!notice || !notice.attachment_path) {
      return res.status(404).json({
        success: false,
        message: 'Attachment not found.',
      });
    }

    const safePath = storageService.resolveSafeFilePath(notice.attachment_path);
    if (!safePath || !fs.existsSync(safePath)) {
      return res.status(404).json({
        success: false,
        message: 'Attachment file is missing on server.',
      });
    }

    const shouldDownload = parseBooleanFlag(req.query.download);
    const safeFilename = path.basename(safePath);

    if (shouldDownload) {
      return res.download(safePath, safeFilename);
    }

    return res.sendFile(safePath);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/admin/all
 * Admin-only endpoint returning all notices (drafts, scheduled, published, expired).
 */
async function getAdminNotices(req, res, next) {
  try {
    const { status, category, audience, department, search, page, limit } =
      req.query;
    const result = await noticeModel.findAllAdminNotices({
      statusFilter: status || 'all',
      category,
      audience,
      department,
      search,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      notices: result.notices.map(formatNoticeResponse),
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/admin/stats
 * Admin-only endpoint returning dashboard notice summary counts.
 */
async function getAdminStats(_req, res, next) {
  try {
    const stats = await noticeModel.getDashboardStats();
    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/notices/admin/:id
 * Admin-only endpoint returning any notice by ID (including drafts and expired).
 */
async function getAdminNoticeById(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const notice = await noticeModel.findAdminNoticeById(noticeId);
    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    return res.status(200).json({
      success: true,
      notice: formatNoticeResponse(notice),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/notices
 * Admin-only endpoint to create a new notice with an optional attachment.
 */
async function createNotice(req, res, next) {
  try {
    const { errors, data } = validateNoticePayload(req.body);
    if (errors.length > 0) {
      if (req.file?.filename) {
        await storageService.deleteFileIfExists(req.file.filename);
      }
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const attachmentPath = req.file ? req.file.filename : null;

    const created = await noticeModel.createNotice({
      ...data,
      attachmentPath,
      createdBy: req.admin.admin_id,
    });

    return res.status(201).json({
      success: true,
      message: 'Notice created successfully.',
      notice: formatNoticeResponse(created),
    });
  } catch (err) {
    if (req.file?.filename) {
      await storageService.deleteFileIfExists(req.file.filename).catch(() => {});
    }
    return next(err);
  }
}

/**
 * PUT /api/notices/:id
 * Admin-only endpoint to update an existing notice and optionally replace or remove its attachment.
 */
async function updateNotice(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      if (req.file?.filename) {
        await storageService.deleteFileIfExists(req.file.filename);
      }
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const existing = await noticeModel.findAdminNoticeById(noticeId);
    if (!existing) {
      if (req.file?.filename) {
        await storageService.deleteFileIfExists(req.file.filename);
      }
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    const { errors, data } = validateNoticePayload(req.body);
    if (errors.length > 0) {
      if (req.file?.filename) {
        await storageService.deleteFileIfExists(req.file.filename);
      }
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const removeAttachment = parseBooleanFlag(req.body.remove_attachment);
    let nextAttachmentPath = existing.attachment_path;

    if (req.file) {
      nextAttachmentPath = req.file.filename;
    } else if (removeAttachment) {
      nextAttachmentPath = null;
    }

    const updated = await noticeModel.updateNotice(noticeId, {
      ...data,
      attachmentPath: nextAttachmentPath,
    });

    if (
      existing.attachment_path &&
      (req.file || removeAttachment) &&
      existing.attachment_path !== nextAttachmentPath
    ) {
      await storageService.deleteFileIfExists(existing.attachment_path);
    }

    return res.status(200).json({
      success: true,
      message: 'Notice updated successfully.',
      notice: formatNoticeResponse(updated),
    });
  } catch (err) {
    if (req.file?.filename) {
      await storageService.deleteFileIfExists(req.file.filename).catch(() => {});
    }
    return next(err);
  }
}

/**
 * DELETE /api/notices/:id
 * Admin-only endpoint to delete a notice and its stored attachment.
 */
async function deleteNotice(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const existing = await noticeModel.findAdminNoticeById(noticeId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    await noticeModel.deleteNotice(noticeId);

    if (existing.attachment_path) {
      await storageService.deleteFileIfExists(existing.attachment_path);
    }

    return res.status(200).json({
      success: true,
      message: 'Notice deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/notices/:id/publish
 * Admin-only endpoint to toggle or explicitly set published/draft status.
 */
async function togglePublishStatus(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const existing = await noticeModel.findAdminNoticeById(noticeId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    const requestedStatus = req.body.status
      ? String(req.body.status).trim().toLowerCase()
      : existing.status === 'published'
      ? 'draft'
      : 'published';

    if (!NOTICE_STATUSES.includes(requestedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be "published" or "draft".',
      });
    }

    const updated = await noticeModel.updatePublishStatus(
      noticeId,
      requestedStatus
    );

    return res.status(200).json({
      success: true,
      message:
        requestedStatus === 'published'
          ? 'Notice published successfully.'
          : 'Notice moved to drafts.',
      notice: formatNoticeResponse(updated),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/notices/:id/pin
 * Admin-only endpoint to toggle or explicitly set pinned status.
 */
async function togglePinStatus(req, res, next) {
  try {
    const noticeId = parsePositiveInt(req.params.id);
    if (!noticeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notice ID.',
      });
    }

    const existing = await noticeModel.findAdminNoticeById(noticeId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found.',
      });
    }

    const nextPinned =
      req.body.is_pinned !== undefined
        ? parseBooleanFlag(req.body.is_pinned)
        : !Boolean(existing.is_pinned);

    const updated = await noticeModel.updatePinStatus(noticeId, nextPinned);

    return res.status(200).json({
      success: true,
      message: nextPinned
        ? 'Notice pinned to top announcements.'
        : 'Notice unpinned.',
      notice: formatNoticeResponse(updated),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllPublicNotices,
  getStudentNotices,
  getTeacherNotices,
  getPublicNoticeById,
  getNoticeAttachment,
  getAdminNotices,
  getAdminStats,
  getAdminNoticeById,
  createNotice,
  updateNotice,
  deleteNotice,
  togglePublishStatus,
  togglePinStatus,
};
