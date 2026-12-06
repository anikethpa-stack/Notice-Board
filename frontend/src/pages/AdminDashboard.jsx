import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import CategoryFilter from '../components/CategoryFilter';
import DepartmentFilter from '../components/DepartmentFilter';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import {
  NOTICE_AUDIENCES,
  formatDisplayDate,
} from '../constants/noticeConstants';
import { extractErrorMessage } from '../services/api';
import {
  deleteNotice,
  fetchAdminNotices,
  fetchAdminStats,
  toggleNoticePin,
  toggleNoticePublish,
} from '../services/noticeService';

const STATUS_BADGES = {
  published: 'text-bg-success',
  draft: 'text-bg-secondary',
  expired: 'text-bg-danger',
  scheduled: 'text-bg-info',
};

export default function AdminDashboard() {
  const location = useLocation();
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    drafts: 0,
    expired: 0,
  });
  const [notices, setNotices] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [audienceFilter, setAudienceFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.success || '');
  const [noticeToDelete, setNoticeToDelete] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, noticesRes] = await Promise.all([
        fetchAdminStats(),
        fetchAdminNotices({
          status: statusFilter,
          category: categoryFilter !== 'All' ? categoryFilter : undefined,
          department: departmentFilter !== 'All' ? departmentFilter : undefined,
          audience: audienceFilter !== 'All' ? audienceFilter : undefined,
          search: search.trim() || undefined,
          page,
          limit: 10,
        }),
      ]);
      setStats(statsRes.stats || { total: 0, published: 0, drafts: 0, expired: 0 });
      setNotices(noticesRes.notices || []);
      setPagination(noticesRes.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, departmentFilter, audienceFilter, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboardData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

  async function handleTogglePublish(notice) {
    setActionLoadingId(notice.notice_id);
    setError('');
    setSuccessMsg('');
    try {
      const nextStatus = notice.status === 'published' ? 'draft' : 'published';
      const res = await toggleNoticePublish(notice.notice_id, nextStatus);
      setSuccessMsg(res.message);
      await loadDashboardData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update notice status.'));
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleTogglePin(notice) {
    setActionLoadingId(notice.notice_id);
    setError('');
    setSuccessMsg('');
    try {
      const res = await toggleNoticePin(notice.notice_id, !notice.is_pinned);
      setSuccessMsg(res.message);
      await loadDashboardData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update pin status.'));
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!noticeToDelete) return;
    setActionLoadingId(noticeToDelete.notice_id);
    setError('');
    setSuccessMsg('');
    try {
      const res = await deleteNotice(noticeToDelete.notice_id);
      setSuccessMsg(res.message);
      setNoticeToDelete(null);
      await loadDashboardData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete notice.'));
    } finally {
      setActionLoadingId(null);
    }
  }

  const statCards = [
    {
      label: 'Total Notices',
      value: stats.total,
      icon: 'bi-collection-fill',
      color: 'text-primary',
      bg: 'bg-primary-subtle',
    },
    {
      label: 'Published Active',
      value: stats.published,
      icon: 'bi-check-circle-fill',
      color: 'text-success',
      bg: 'bg-success-subtle',
    },
    {
      label: 'Draft Notices',
      value: stats.drafts,
      icon: 'bi-file-earmark-text-fill',
      color: 'text-secondary',
      bg: 'bg-secondary-subtle',
    },
    {
      label: 'Expired Notices',
      value: stats.expired,
      icon: 'bi-calendar-x-fill',
      color: 'text-danger',
      bg: 'bg-danger-subtle',
    },
  ];

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-3">
          <AdminSidebar />
        </div>

        <div className="col-lg-9">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <div>
              <h1 className="h3 fw-bold mb-1">RVCE MCA Admin Dashboard</h1>
              <p className="text-muted small mb-0">
                Manage Department of MCA notices, attachments, visibility
                schedules, and pinned announcements.
              </p>
            </div>
            <Link to="/admin/notices/create" className="btn btn-primary">
              <i className="bi bi-plus-lg me-1"></i>
              Create New Notice
            </Link>
          </div>

          {successMsg && (
            <div
              className="alert alert-success alert-dismissible fade show"
              role="alert"
            >
              <i className="bi bi-check-circle-fill me-2"></i>
              {successMsg}
              <button
                type="button"
                className="btn-close"
                onClick={() => setSuccessMsg('')}
                aria-label="Close"
              ></button>
            </div>
          )}

          {error && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </div>
          )}

          {/* Summary Stat Cards */}
          <div className="row g-3 mb-4">
            {statCards.map((card) => (
              <div className="col-6 col-xl-3" key={card.label}>
                <div className="stat-card p-3 h-100">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="small text-muted fw-medium">
                      {card.label}
                    </span>
                    <span
                      className={`d-inline-flex align-items-center justify-content-center rounded-2 ${card.bg} ${card.color}`}
                      style={{ width: '32px', height: '32px' }}
                    >
                      <i className={`bi ${card.icon}`}></i>
                    </span>
                  </div>
                  <div className="h3 fw-bold mb-0">{card.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white border rounded-3 p-3 mb-3">
            <div className="row g-2">
              <div className="col-12 col-xl-4">
                <SearchBar
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    setPage(1);
                  }}
                  placeholder="Search all MCA notices..."
                />
              </div>
              <div className="col-sm-6 col-md-3 col-xl-2">
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by status"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
              <div className="col-sm-6 col-md-3 col-xl-2">
                <CategoryFilter
                  value={categoryFilter}
                  onChange={(val) => {
                    setCategoryFilter(val);
                    setPage(1);
                  }}
                />
              </div>
              <div className="col-sm-6 col-md-3 col-xl-2">
                <DepartmentFilter
                  value={departmentFilter}
                  onChange={(val) => {
                    setDepartmentFilter(val);
                    setPage(1);
                  }}
                />
              </div>
              <div className="col-sm-6 col-md-3 col-xl-2">
                <select
                  className="form-select"
                  value={audienceFilter}
                  onChange={(e) => {
                    setAudienceFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by audience"
                >
                  <option value="All">All Audiences</option>
                  {NOTICE_AUDIENCES.map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Notices Table */}
          <div className="bg-white border rounded-3 overflow-hidden">
            <div className="px-3 py-2 border-bottom bg-light d-flex justify-content-between align-items-center">
              <span className="fw-semibold small text-dark">
                Manage Notices ({pagination.total})
              </span>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : notices.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                No notices found.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase text-muted">
                    <tr>
                      <th>Notice</th>
                      <th>Audience &amp; Dept</th>
                      <th>Dates</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notices.map((notice) => {
                      const effectiveStatus =
                        notice.effective_status || notice.status;
                      const isBusy = actionLoadingId === notice.notice_id;
                      return (
                        <tr key={notice.notice_id}>
                          <td style={{ minWidth: '220px' }}>
                            <div className="fw-semibold text-dark">
                              {notice.is_pinned && (
                                <i
                                  className="bi bi-pin-angle-fill text-warning me-1"
                                  title="Pinned"
                                ></i>
                              )}
                              {notice.title}
                            </div>
                            <div className="small text-muted">
                              {notice.category}
                              {notice.attachment_path && (
                                <span className="ms-2 text-primary">
                                  <i className="bi bi-paperclip"></i> Attachment
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="small">
                            <div className="fw-medium">{notice.audience}</div>
                            <div className="text-muted">
                              {notice.department}
                            </div>
                          </td>
                          <td className="small text-muted">
                            <div>
                              Pub: {formatDisplayDate(notice.publish_date)}
                            </div>
                            <div>
                              Exp: {formatDisplayDate(notice.expiry_date)}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`badge text-capitalize ${
                                STATUS_BADGES[effectiveStatus] ||
                                'text-bg-secondary'
                              }`}
                            >
                              {effectiveStatus}
                            </span>
                          </td>
                          <td className="text-end text-nowrap">
                            <div className="btn-group btn-group-sm" role="group">
                              <button
                                type="button"
                                className={`btn ${
                                  notice.is_pinned
                                    ? 'btn-warning'
                                    : 'btn-outline-secondary'
                                }`}
                                title={notice.is_pinned ? 'Unpin' : 'Pin'}
                                disabled={isBusy}
                                onClick={() => handleTogglePin(notice)}
                              >
                                <i className="bi bi-pin-angle"></i>
                              </button>
                              <button
                                type="button"
                                className={`btn ${
                                  notice.status === 'published'
                                    ? 'btn-outline-success'
                                    : 'btn-outline-primary'
                                }`}
                                title={
                                  notice.status === 'published'
                                    ? 'Move to Draft'
                                    : 'Publish'
                                }
                                disabled={isBusy}
                                onClick={() => handleTogglePublish(notice)}
                              >
                                <i
                                  className={`bi ${
                                    notice.status === 'published'
                                      ? 'bi-eye-slash'
                                      : 'bi-send'
                                  }`}
                                ></i>
                              </button>
                              <Link
                                to={`/admin/notices/${notice.notice_id}/edit`}
                                className="btn btn-outline-primary"
                                title="Edit Notice"
                              >
                                <i className="bi bi-pencil"></i>
                              </Link>
                              <button
                                type="button"
                                className="btn btn-outline-danger"
                                title="Delete Notice"
                                disabled={isBusy}
                                onClick={() => setNoticeToDelete(notice)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {noticeToDelete && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Confirm Notice Deletion</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setNoticeToDelete(null)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <p className="mb-1">
                  Are you sure you want to permanently delete this notice?
                </p>
                <p className="fw-semibold text-dark mb-0">
                  &ldquo;{noticeToDelete.title}&rdquo;
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setNoticeToDelete(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={actionLoadingId === noticeToDelete.notice_id}
                  onClick={handleConfirmDelete}
                >
                  {actionLoadingId === noticeToDelete.notice_id
                    ? 'Deleting...'
                    : 'Delete Notice'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
