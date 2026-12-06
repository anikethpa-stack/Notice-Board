const { pool } = require('../config/db');
const { GENERAL_NOTICE_SCOPES } = require('../config/constants');

/**
 * Returns today's YYYY-MM-DD date in the configured application timezone
 * (defaults to Asia/Kolkata for RVCE Bengaluru) to avoid UTC-vs-IST drift
 * between MySQL containers and clients.
 */
function getCurrentAppDate() {
  const timeZone = process.env.APP_TIMEZONE || 'Asia/Kolkata';
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

/**
 * Data access layer for the `notices` table.
 * Enforces visibility rules for public portals and provides full management
 * queries for the admin dashboard.
 */

function buildPublicWhereClause({ audiences, category, department, search, pinnedOnly }) {
  const today = getCurrentAppDate();
  const conditions = [
    "n.status = 'published'",
    'n.publish_date <= ?',
    'n.expiry_date >= ?',
  ];
  const params = [today, today];

  if (Array.isArray(audiences) && audiences.length > 0) {
    const placeholders = audiences.map(() => '?').join(', ');
    conditions.push(`n.audience IN (${placeholders})`);
    params.push(...audiences);
  }

  if (category && category !== 'All') {
    conditions.push('n.category = ?');
    params.push(category);
  }

  if (department && department !== 'All') {
    if (department === 'MCA (All Semesters)') {
      conditions.push(
        "n.department IN ('MCA (All Semesters)', 'College-Wide', 'MCA')"
      );
    } else if (department === 'RVCE Institutional (College-Wide)') {
      conditions.push(
        "n.department IN ('RVCE Institutional (College-Wide)', 'College-Wide')"
      );
    } else if (GENERAL_NOTICE_SCOPES.includes(department)) {
      conditions.push('n.department = ?');
      params.push(department);
    } else {
      // Specific MCA batch/wing views also include general MCA & College-Wide notices.
      const generalPlaceholders = GENERAL_NOTICE_SCOPES.map(() => '?').join(', ');
      conditions.push(
        `(n.department = ? OR n.department IN (${generalPlaceholders}))`
      );
      params.push(department, ...GENERAL_NOTICE_SCOPES);
    }
  }

  if (search && search.trim()) {
    const keyword = `%${search.trim()}%`;
    conditions.push(
      '(n.title LIKE ? OR n.description LIKE ? OR n.category LIKE ? OR n.department LIKE ?)'
    );
    params.push(keyword, keyword, keyword, keyword);
  }

  if (pinnedOnly) {
    conditions.push('n.is_pinned = 1');
  }

  return {
    whereSql: `WHERE ${conditions.join(' AND ')}`,
    params,
  };
}

async function findPublicNotices({
  audiences = ['Students', 'Teachers', 'Everyone'],
  category,
  department,
  search,
  pinnedOnly = false,
  page = 1,
  limit = 10,
}) {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
  const offset = (safePage - 1) * safeLimit;

  const { whereSql, params } = buildPublicWhereClause({
    audiences,
    category,
    department,
    search,
    pinnedOnly,
  });

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM notices n ${whereSql}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `SELECT
       n.notice_id,
       n.title,
       n.description,
       n.category,
       n.audience,
       n.department,
       n.attachment_path,
       n.created_at,
       n.updated_at,
       n.publish_date,
       n.expiry_date,
       n.status,
       n.is_pinned,
       n.created_by,
       a.username AS author_name
     FROM notices n
     INNER JOIN admin a ON n.created_by = a.admin_id
     ${whereSql}
     ORDER BY n.is_pinned DESC, n.publish_date DESC, n.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  return {
    notices: rows,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function findPublicNoticeById(noticeId) {
  const today = getCurrentAppDate();
  const [rows] = await pool.query(
    `SELECT
       n.notice_id,
       n.title,
       n.description,
       n.category,
       n.audience,
       n.department,
       n.attachment_path,
       n.created_at,
       n.updated_at,
       n.publish_date,
       n.expiry_date,
       n.status,
       n.is_pinned,
       n.created_by,
       a.username AS author_name
     FROM notices n
     INNER JOIN admin a ON n.created_by = a.admin_id
     WHERE n.notice_id = ?
       AND n.status = 'published'
       AND n.publish_date <= ?
       AND n.expiry_date >= ?
     LIMIT 1`,
    [noticeId, today, today]
  );
  return rows[0] || null;
}

async function findAllAdminNotices({
  statusFilter = 'all',
  category,
  audience,
  department,
  search,
  page = 1,
  limit = 10,
}) {
  const today = getCurrentAppDate();
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
  const offset = (safePage - 1) * safeLimit;

  const conditions = [];
  const params = [];

  if (statusFilter === 'published') {
    conditions.push(
      "n.status = 'published' AND n.publish_date <= ? AND n.expiry_date >= ?"
    );
    params.push(today, today);
  } else if (statusFilter === 'draft') {
    conditions.push("n.status = 'draft'");
  } else if (statusFilter === 'expired') {
    conditions.push('n.expiry_date < ?');
    params.push(today);
  } else if (statusFilter === 'scheduled') {
    conditions.push("n.status = 'published' AND n.publish_date > ?");
    params.push(today);
  }

  if (category && category !== 'All') {
    conditions.push('n.category = ?');
    params.push(category);
  }

  if (audience && audience !== 'All') {
    conditions.push('n.audience = ?');
    params.push(audience);
  }

  if (department && department !== 'All') {
    if (department === 'RVCE Institutional (College-Wide)') {
      conditions.push(
        "n.department IN ('RVCE Institutional (College-Wide)', 'College-Wide')"
      );
    } else {
      conditions.push('n.department = ?');
      params.push(department);
    }
  }

  if (search && search.trim()) {
    const keyword = `%${search.trim()}%`;
    conditions.push(
      '(n.title LIKE ? OR n.description LIKE ? OR n.category LIKE ? OR n.department LIKE ?)'
    );
    params.push(keyword, keyword, keyword, keyword);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM notices n ${whereSql}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `SELECT
       n.notice_id,
       n.title,
       n.description,
       n.category,
       n.audience,
       n.department,
       n.attachment_path,
       n.created_at,
       n.updated_at,
       n.publish_date,
       n.expiry_date,
       n.status,
       n.is_pinned,
       n.created_by,
       a.username AS author_name,
       CASE
         WHEN n.expiry_date < ? THEN 'expired'
         WHEN n.status = 'draft' THEN 'draft'
         WHEN n.publish_date > ? THEN 'scheduled'
         ELSE 'published'
       END AS effective_status
     FROM notices n
     INNER JOIN admin a ON n.created_by = a.admin_id
     ${whereSql}
     ORDER BY n.is_pinned DESC, n.created_at DESC
     LIMIT ? OFFSET ?`,
    [today, today, ...params, safeLimit, offset]
  );

  return {
    notices: rows,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function findAdminNoticeById(noticeId) {
  const [rows] = await pool.query(
    `SELECT
       n.notice_id,
       n.title,
       n.description,
       n.category,
       n.audience,
       n.department,
       n.attachment_path,
       n.created_at,
       n.updated_at,
       n.publish_date,
       n.expiry_date,
       n.status,
       n.is_pinned,
       n.created_by,
       a.username AS author_name
     FROM notices n
     INNER JOIN admin a ON n.created_by = a.admin_id
     WHERE n.notice_id = ?
     LIMIT 1`,
    [noticeId]
  );
  return rows[0] || null;
}

async function getDashboardStats() {
  const today = getCurrentAppDate();
  const [rows] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN status = 'published' AND publish_date <= ? AND expiry_date >= ? THEN 1 ELSE 0 END), 0) AS published,
       COALESCE(SUM(CASE WHEN status = 'draft' AND expiry_date >= ? THEN 1 ELSE 0 END), 0) AS drafts,
       COALESCE(SUM(CASE WHEN expiry_date < ? THEN 1 ELSE 0 END), 0) AS expired,
       COALESCE(SUM(CASE WHEN status = 'published' AND publish_date > ? AND expiry_date >= ? THEN 1 ELSE 0 END), 0) AS scheduled,
       COALESCE(SUM(CASE WHEN is_pinned = 1 AND status = 'published' AND expiry_date >= ? THEN 1 ELSE 0 END), 0) AS pinned
     FROM notices`,
    [today, today, today, today, today, today, today]
  );
  const stats = rows[0] || {};
  return {
    total: Number(stats.total || 0),
    published: Number(stats.published || 0),
    drafts: Number(stats.drafts || 0),
    expired: Number(stats.expired || 0),
    scheduled: Number(stats.scheduled || 0),
    pinned: Number(stats.pinned || 0),
  };
}

async function createNotice({
  title,
  description,
  category,
  audience,
  department,
  attachmentPath,
  publishDate,
  expiryDate,
  status,
  isPinned,
  createdBy,
}) {
  const [result] = await pool.query(
    `INSERT INTO notices (
       title,
       description,
       category,
       audience,
       department,
       attachment_path,
       publish_date,
       expiry_date,
       status,
       is_pinned,
       created_by
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      description,
      category,
      audience,
      department,
      attachmentPath || null,
      publishDate,
      expiryDate,
      status,
      isPinned ? 1 : 0,
      createdBy,
    ]
  );

  return findAdminNoticeById(result.insertId);
}

async function updateNotice(
  noticeId,
  {
    title,
    description,
    category,
    audience,
    department,
    attachmentPath,
    publishDate,
    expiryDate,
    status,
    isPinned,
  }
) {
  await pool.query(
    `UPDATE notices
     SET
       title = ?,
       description = ?,
       category = ?,
       audience = ?,
       department = ?,
       attachment_path = ?,
       publish_date = ?,
       expiry_date = ?,
       status = ?,
       is_pinned = ?
     WHERE notice_id = ?`,
    [
      title,
      description,
      category,
      audience,
      department,
      attachmentPath,
      publishDate,
      expiryDate,
      status,
      isPinned ? 1 : 0,
      noticeId,
    ]
  );

  return findAdminNoticeById(noticeId);
}

async function deleteNotice(noticeId) {
  const [result] = await pool.query('DELETE FROM notices WHERE notice_id = ?', [
    noticeId,
  ]);
  return result.affectedRows > 0;
}

async function updatePublishStatus(noticeId, status) {
  await pool.query('UPDATE notices SET status = ? WHERE notice_id = ?', [
    status,
    noticeId,
  ]);
  return findAdminNoticeById(noticeId);
}

async function updatePinStatus(noticeId, isPinned) {
  await pool.query('UPDATE notices SET is_pinned = ? WHERE notice_id = ?', [
    isPinned ? 1 : 0,
    noticeId,
  ]);
  return findAdminNoticeById(noticeId);
}

module.exports = {
  findPublicNotices,
  findPublicNoticeById,
  findAllAdminNotices,
  findAdminNoticeById,
  getDashboardStats,
  createNotice,
  updateNotice,
  deleteNotice,
  updatePublishStatus,
  updatePinStatus,
};
