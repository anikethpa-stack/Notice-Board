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
  'MCA (All Semesters)',
  'MCA 1st Year (Sem I & II)',
  'MCA 2nd Year (Sem III & IV)',
  'MCA Placement & Internship Cell',
  'MCA Exam & Academic Cell',
  'MCA Labs & Project Wing',
  'RVCE Institutional (College-Wide)',
];

// General scopes automatically included when filtering by a specific MCA batch/wing,
// plus legacy values so any existing database rows remain compatible.
const GENERAL_NOTICE_SCOPES = [
  'MCA (All Semesters)',
  'RVCE Institutional (College-Wide)',
  'College-Wide',
  'MCA',
];

const ACCEPTED_NOTICE_DEPARTMENTS = Array.from(
  new Set([...NOTICE_DEPARTMENTS, ...GENERAL_NOTICE_SCOPES])
);

const NOTICE_STATUSES = ['draft', 'published'];

const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

module.exports = {
  NOTICE_CATEGORIES,
  NOTICE_AUDIENCES,
  NOTICE_DEPARTMENTS,
  GENERAL_NOTICE_SCOPES,
  ACCEPTED_NOTICE_DEPARTMENTS,
  NOTICE_STATUSES,
  ALLOWED_FILE_EXTENSIONS,
  ALLOWED_MIME_TYPES,
};
