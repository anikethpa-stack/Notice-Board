export const NOTICE_CATEGORIES = [
  'Examination',
  'Placement',
  'Events',
  'Workshops',
  'Holidays',
  'Academic announcements',
  'General announcements',
];

export const NOTICE_AUDIENCES = ['Students', 'Teachers', 'Everyone'];

export const NOTICE_DEPARTMENTS = [
  'MCA (All Semesters)',
  'MCA 1st Year (Sem I & II)',
  'MCA 2nd Year (Sem III & IV)',
  'MCA Placement & Internship Cell',
  'MCA Exam & Academic Cell',
  'MCA Labs & Project Wing',
  'RVCE Institutional (College-Wide)',
];

export const GENERAL_MCA_SCOPES = [
  'MCA (All Semesters)',
  'RVCE Institutional (College-Wide)',
  'College-Wide',
  'MCA',
];

export const CATEGORY_BADGE_MAP = {
  Examination: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle',
  Placement: 'bg-success-subtle text-success-emphasis border border-success-subtle',
  Events: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle',
  Workshops: 'bg-info-subtle text-info-emphasis border border-info-subtle',
  Holidays: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  'Academic announcements':
    'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle',
  'General announcements':
    'bg-light text-dark border border-secondary-subtle',
};

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isImageFile(filename) {
  if (!filename) return false;
  return /\.(jpg|jpeg|png)$/i.test(filename);
}

export function isPdfFile(filename) {
  if (!filename) return false;
  return /\.pdf$/i.test(filename);
}
