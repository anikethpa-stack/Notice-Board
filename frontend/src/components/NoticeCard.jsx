import React from 'react';
import { Link } from 'react-router-dom';
import {
  CATEGORY_BADGE_MAP,
  formatDisplayDate,
  isImageFile,
  isPdfFile,
} from '../constants/noticeConstants';
import { resolveBackendAssetUrl } from '../services/api';

export default function NoticeCard({ notice }) {
  const badgeClass =
    CATEGORY_BADGE_MAP[notice.category] ||
    'bg-secondary-subtle text-secondary-emphasis';
  const hasAttachment = Boolean(notice.attachment_path);
  const downloadHref = notice.download_url
    ? resolveBackendAssetUrl(notice.download_url)
    : '';

  return (
    <article
      className={`notice-card p-3 p-md-4 h-100 d-flex flex-column ${
        notice.is_pinned ? 'notice-card-pinned' : ''
      }`}
    >
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        {notice.is_pinned && (
          <span className="badge text-bg-warning text-dark">
            <i className="bi bi-pin-angle-fill me-1"></i>
            Pinned
          </span>
        )}
        <span className={`badge rounded-pill ${badgeClass}`}>
          {notice.category}
        </span>
        <span className="badge rounded-pill bg-light text-dark border">
          <i className="bi bi-building me-1"></i>
          {notice.department}
        </span>
        <span className="badge rounded-pill bg-light text-secondary border ms-auto">
          <i className="bi bi-people me-1"></i>
          {notice.audience}
        </span>
      </div>

      <h3 className="h5 fw-semibold mb-2">
        <Link
          to={`/notices/${notice.notice_id}`}
          className="text-decoration-none text-dark stretched-link-title"
        >
          {notice.title}
        </Link>
      </h3>

      <p className="notice-description-preview small mb-3 flex-grow-1">
        {notice.description}
      </p>

      <div className="border-top pt-3 mt-auto">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted mb-2">
          <span>
            <i className="bi bi-calendar-event me-1"></i>
            Published: <strong>{formatDisplayDate(notice.publish_date)}</strong>
          </span>
          <span>
            <i className="bi bi-hourglass-split me-1"></i>
            Expires: <strong>{formatDisplayDate(notice.expiry_date)}</strong>
          </span>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <Link
            to={`/notices/${notice.notice_id}`}
            className="btn btn-sm btn-outline-primary"
          >
            Read Full Notice
            <i className="bi bi-arrow-right ms-1"></i>
          </Link>

          {hasAttachment && (
            <a
              href={downloadHref}
              className="btn btn-sm btn-outline-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i
                className={`bi ${
                  isPdfFile(notice.attachment_path)
                    ? 'bi-file-earmark-pdf text-danger'
                    : isImageFile(notice.attachment_path)
                    ? 'bi-file-earmark-image text-primary'
                    : 'bi-paperclip'
                } me-1`}
              ></i>
              Download
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
