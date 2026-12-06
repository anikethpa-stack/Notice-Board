import React, { useEffect, useState } from 'react';
import CategoryFilter from './CategoryFilter';
import DepartmentFilter from './DepartmentFilter';
import NoticeList from './NoticeList';
import Pagination from './Pagination';
import SearchBar from './SearchBar';
import { GENERAL_MCA_SCOPES } from '../constants/noticeConstants';
import { extractErrorMessage } from '../services/api';

/**
 * Shared public notice-board view used by both StudentPortal and TeacherPortal
 * with portal-specific fetcher, branding, and accent styling.
 */
export default function PublicNoticeBoard({
  title,
  subtitle,
  badgeText,
  headerClass,
  iconClass,
  accentBtnClass,
  fetcher,
}) {
  const [notices, setNotices] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [department, setDepartment] = useState('All');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function loadNotices() {
      setLoading(true);
      setError('');
      try {
        const data = await fetcher({
          search: debouncedSearch || undefined,
          category: category !== 'All' ? category : undefined,
          department: department !== 'All' ? department : undefined,
          pinned: pinnedOnly ? 'true' : undefined,
          page,
          limit: 8,
        });
        if (active) {
          setNotices(data.notices || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load notices.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadNotices();
    return () => {
      active = false;
    };
  }, [fetcher, debouncedSearch, category, department, pinnedOnly, page]);

  function handleResetFilters() {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setDepartment('All');
    setPinnedOnly(false);
    setPage(1);
  }

  return (
    <div>
      <section className={`${headerClass} py-4 mb-4`}>
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <span className="badge text-bg-light border mb-2">
                <i className="bi bi-eye me-1"></i>
                {badgeText}
              </span>
              <h1 className="h2 fw-bold mb-1">
                <i className={`bi ${iconClass} me-2`}></i>
                {title}
              </h1>
              <p className="text-muted mb-0">{subtitle}</p>
            </div>
            <div className="bg-white border rounded-3 px-3 py-2 text-center">
              <div className="small text-muted">Active Notices</div>
              <div className="h4 fw-bold mb-0">{pagination.total}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="container pb-4">
        <div className="bg-white border rounded-3 p-3 mb-4">
          <div className="row g-2 align-items-center">
            <div className="col-lg-5">
              <SearchBar value={search} onChange={setSearch} />
            </div>
            <div className="col-sm-6 col-lg-3">
              <CategoryFilter
                value={category}
                onChange={(val) => {
                  setCategory(val);
                  setPage(1);
                }}
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <DepartmentFilter
                value={department}
                onChange={(val) => {
                  setDepartment(val);
                  setPage(1);
                }}
              />
            </div>
            <div className="col-lg-1 d-grid">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleResetFilters}
                title="Reset filters"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-2 border-top">
            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                id="pinnedOnlyToggle"
                checked={pinnedOnly}
                onChange={(e) => {
                  setPinnedOnly(e.target.checked);
                  setPage(1);
                }}
              />
              <label className="form-check-label small" htmlFor="pinnedOnlyToggle">
                Show pinned / important announcements only
              </label>
            </div>

            {department !== 'All' && !GENERAL_MCA_SCOPES.includes(department) && (
              <span className={`badge ${accentBtnClass}`}>
                Showing {department} + General MCA notices
              </span>
            )}
          </div>
        </div>

        <NoticeList
          notices={notices}
          loading={loading}
          error={error}
          emptyMessage="No active notices found for the selected filters."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
