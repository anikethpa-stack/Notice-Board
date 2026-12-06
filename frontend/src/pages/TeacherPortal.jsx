import React from 'react';
import PublicNoticeBoard from '../components/PublicNoticeBoard';
import { fetchTeacherNotices } from '../services/noticeService';

export default function TeacherPortal() {
  return (
    <PublicNoticeBoard
      title="Teacher Notice Portal"
      subtitle="View faculty-specific notices, college-wide announcements, and department circulars in a read-only view."
      badgeText="Faculty View — Read-Only"
      headerClass="portal-header-teacher"
      iconClass="bi-person-workspace text-success"
      accentBtnClass="text-bg-success"
      fetcher={fetchTeacherNotices}
    />
  );
}
