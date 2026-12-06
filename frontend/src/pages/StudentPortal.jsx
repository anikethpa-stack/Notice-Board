import React from 'react';
import PublicNoticeBoard from '../components/PublicNoticeBoard';
import { fetchStudentNotices } from '../services/noticeService';

export default function StudentPortal() {
  return (
    <PublicNoticeBoard
      title="RVCE MCA Student Notice Portal"
      subtitle="Official notices for RVCE MCA students (Semesters I–IV): exam schedules, placement drives, lab circulars, and workshops."
      badgeText="MCA Student View — Read-Only"
      headerClass="portal-header-student"
      iconClass="bi-mortarboard-fill text-danger"
      accentBtnClass="text-bg-dark"
      fetcher={fetchStudentNotices}
    />
  );
}
