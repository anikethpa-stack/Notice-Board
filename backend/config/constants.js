/**
 * Domain constants shared across validation, models, and controllers.
 */

const NOTICE_CATEGORIES = [
  'Examination',
  'Placement',
  'Events',
  'Workshops',
  'Holidays',
  'Academic announcements',
  'General announcements',
];

const NOTICE_AUDIENCES = ['Students', 'Teachers', 'Everyone'];

const NOTICE_DEPARTMENTS = [
  'College-Wide',
  'Computer Science (CSE)',
  'MCA',
  'Information Technology (IT)',
  'Electronics (ECE)',
  'Electrical (EEE)',
  'Mechanical (ME)',
  'Civil (CE)',
  'Business Administration (MBA)',
];

const NOTICE_STATUSES = ['draft', 'published'];

const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

module.exports = {
  NOTICE_CATEGORIES,
  NOTICE_AUDIENCES,
  NOTICE_DEPARTMENTS,
  NOTICE_STATUSES,
  ALLOWED_FILE_EXTENSIONS,
  ALLOWED_MIME_TYPES,
};
