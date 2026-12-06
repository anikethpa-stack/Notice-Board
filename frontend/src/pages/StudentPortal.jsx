import React from 'react';
import PublicNoticeBoard from '../components/PublicNoticeBoard';
import { fetchStudentNotices } from '../services/noticeService';

export default function StudentPortal() {
  return (
    <PublicNoticeBoard
      title="Student Notice Portal"
      subtitle="View student-targeted and college-wide announcements, filter by category or department, and download attachments."
      badgeText="Student View — Read-Only"
      headerClass="portal-header-student"
      iconClass="bi-mortarboard-fill text-primary"
      accentBtnClass="text-bg-primary"
      fetcher={fetchStudentNotices}
    />
  );
}
