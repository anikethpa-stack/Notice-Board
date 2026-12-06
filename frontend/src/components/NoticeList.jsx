import React from 'react';
import NoticeCard from './NoticeCard';

export default function NoticeList({
  notices,
  loading,
  error,
  emptyMessage = 'No notices match your current criteria.',
  columns = 2,
}) {
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading notices...</span>
        </div>
        <p className="text-muted small mt-2 mb-0">Loading notices...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger d-flex align-items-center" role="alert">
        <i className="bi bi-exclamation-triangle-fill me-2"></i>
        <div>{error}</div>
      </div>
    );
  }

  if (!notices || notices.length === 0) {
    return (
      <div className="bg-white border rounded-3 text-center py-5 px-3">
        <i className="bi bi-inbox fs-1 text-muted d-block mb-2"></i>
        <p className="text-muted mb-0">{emptyMessage}</p>
      </div>
    );
  }

  const colClass = columns === 3 ? 'col-md-6 col-lg-4' : 'col-md-6';

  return (
    <div className="row g-3">
      {notices.map((notice) => (
        <div className={colClass} key={notice.notice_id}>
          <NoticeCard notice={notice} />
        </div>
      ))}
    </div>
  );
}
