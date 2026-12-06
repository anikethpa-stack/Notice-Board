import React from 'react';
import PublicNoticeBoard from '../components/PublicNoticeBoard';
import { fetchTeacherNotices } from '../services/noticeService';

export default function TeacherPortal() {
  return (
    <PublicNoticeBoard
      title="RVCE MCA Faculty Notice Portal"
      subtitle="View Department of MCA faculty circulars, BoS & academic meetings, exam duty schedules, and RVCE notices."
      badgeText="MCA Faculty View — Read-Only"
      headerClass="portal-header-teacher"
      iconClass="bi-person-workspace text-primary"
      accentBtnClass="text-bg-primary"
      fetcher={fetchTeacherNotices}
    />
  );
}
