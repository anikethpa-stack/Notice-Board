import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CATEGORY_BADGE_MAP,
  formatDisplayDate,
  isImageFile,
  isPdfFile,
} from '../constants/noticeConstants';
import {
  extractErrorMessage,
  resolveBackendAssetUrl,
} from '../services/api';
import { fetchPublicNoticeById } from '../services/noticeService';

export default function NoticeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadNotice() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchPublicNoticeById(id);
        if (active) {
          setNotice(data.notice);
        }
      } catch (err) {
        if (active) {
          setError(
            extractErrorMessage(
              err,
              'This notice could not be found or has expired.'
            )
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadNotice();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading notice...</span>
        </div>
        <p className="text-muted small mt-2">Loading notice details...</p>
      </div>
    );
  }

  if (error || !notice) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning" role="alert">
          <h4 className="alert-heading h5">Notice Unavailable</h4>
          <p className="mb-3">{error || 'Notice not found.'}</p>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => navigate(-1)}
            >
              Go Back
            </button>
            <Link to="/" className="btn btn-primary btn-sm">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const badgeClass =
    CATEGORY_BADGE_MAP[notice.category] ||
    'bg-secondary-subtle text-secondary-emphasis';
  const viewUrl = notice.attachment_url
    ? resolveBackendAssetUrl(notice.attachment_url)
    : '';
  const downloadUrl = notice.download_url
    ? resolveBackendAssetUrl(notice.download_url)
    : '';

  return (
    <div className="container py-4">
      <div className="mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => navigate(-1)}
        >
          <i className="bi bi-arrow-left me-1"></i>
          Back
        </button>
        <div className="d-flex gap-2">
          <Link to="/student" className="btn btn-outline-primary btn-sm">
            MCA Student Portal
          </Link>
          <Link to="/teacher" className="btn btn-outline-danger btn-sm">
            MCA Faculty Portal
          </Link>
        </div>
      </div>

      <article className="bg-white border rounded-3 p-4 p-md-5 shadow-sm">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          {notice.is_pinned && (
            <span className="badge text-bg-warning text-dark">
              <i className="bi bi-pin-angle-fill me-1"></i>
              Important / Pinned
            </span>
          )}
          <span className={`badge rounded-pill ${badgeClass}`}>
            {notice.category}
          </span>
          <span className="badge rounded-pill bg-light text-dark border">
            <i className="bi bi-building me-1"></i>
            {notice.department}
          </span>
          <span className="badge rounded-pill bg-light text-secondary border">
            <i className="bi bi-people me-1"></i>
            Audience: {notice.audience}
          </span>
        </div>

        <h1 className="h2 fw-bold text-dark mb-3">{notice.title}</h1>

        <div className="row g-2 bg-light border rounded-3 p-3 mb-4 small text-muted">
          <div className="col-sm-6 col-md-3">
            <i className="bi bi-hash me-1"></i>
            Notice ID: <strong className="text-dark">#{notice.notice_id}</strong>
          </div>
          <div className="col-sm-6 col-md-3">
            <i className="bi bi-calendar-check me-1"></i>
            Published:{' '}
            <strong className="text-dark">
              {formatDisplayDate(notice.publish_date)}
            </strong>
          </div>
          <div className="col-sm-6 col-md-3">
            <i className="bi bi-hourglass-split me-1"></i>
            Expires:{' '}
            <strong className="text-dark">
              {formatDisplayDate(notice.expiry_date)}
            </strong>
          </div>
          <div className="col-sm-6 col-md-3">
            <i className="bi bi-person-check me-1"></i>
            Posted by:{' '}
            <strong className="text-dark">{notice.author_name || 'Admin'}</strong>
          </div>
        </div>

        <div className="notice-description-full fs-6 mb-4">
          {notice.description}
        </div>

        {notice.attachment_path && (
          <div className="border-top pt-4 mt-4">
            <h2 className="h6 fw-bold text-uppercase text-muted mb-3">
              <i className="bi bi-paperclip me-1"></i>
              Attached Document
            </h2>

            <div className="border rounded-3 p-3 bg-light">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="fw-medium text-dark">
                  <i
                    className={`bi ${
                      isPdfFile(notice.attachment_path)
                        ? 'bi-file-earmark-pdf-fill text-danger'
                        : 'bi-file-earmark-image-fill text-primary'
                    } me-2`}
                  ></i>
                  {notice.attachment_name}
                </div>
                <div className="d-flex gap-2">
                  <a
                    href={viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-outline-primary"
                  >
                    <i className="bi bi-box-arrow-up-right me-1"></i>
                    Open in New Tab
                  </a>
                  <a
                    href={downloadUrl}
                    className="btn btn-sm btn-primary"
                    download
                  >
                    <i className="bi bi-download me-1"></i>
                    Download File
                  </a>
                </div>
              </div>

              {isImageFile(notice.attachment_path) && (
                <div className="text-center bg-white border rounded p-2">
                  <img
                    src={viewUrl}
                    alt={notice.title}
                    className="img-fluid rounded"
                    style={{ maxHeight: '480px' }}
                  />
                </div>
              )}

              {isPdfFile(notice.attachment_path) && (
                <p className="text-muted small mb-0">
                  PDF document ready to view or download using the buttons
                  above.
                </p>
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
