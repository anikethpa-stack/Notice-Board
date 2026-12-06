import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NoticeList from '../components/NoticeList';
import { extractErrorMessage } from '../services/api';
import { fetchPublicNotices } from '../services/noticeService';

export default function Home() {
  const [pinnedNotices, setPinnedNotices] = useState([]);
  const [recentNotices, setRecentNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadHomeNotices() {
      setLoading(true);
      setError('');
      try {
        const [pinnedRes, recentRes] = await Promise.all([
          fetchPublicNotices({ pinned: 'true', limit: 4 }),
          fetchPublicNotices({ limit: 6 }),
        ]);
        if (active) {
          setPinnedNotices(pinnedRes.notices || []);
          setRecentNotices(recentRes.notices || []);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load announcements.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHomeNotices();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero & Introduction */}
      <section className="hero-banner py-5">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-8">
              <span className="badge rounded-pill bg-primary-subtle text-primary-emphasis border border-primary-subtle mb-3 px-3 py-2">
                <i className="bi bi-building-check me-1"></i>
                Official Digital Campus Communication
              </span>
              <h1 className="display-6 fw-bold text-dark mb-3">
                College Notice Board
              </h1>
              <p className="lead text-secondary mb-0">
                A centralized digital notice board for students and faculty to
                access verified academic announcements, examination schedules,
                placement updates, workshops, and department circulars anytime.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <div className="p-3 rounded-3 bg-light border d-inline-block text-start">
                <div className="small text-muted fw-semibold mb-1">
                  Quick Access
                </div>
                <div className="small text-dark">
                  <i className="bi bi-check-circle-fill text-success me-2"></i>
                  No login required for Students &amp; Teachers
                </div>
                <div className="small text-dark mt-1">
                  <i className="bi bi-file-earmark-pdf-fill text-danger me-2"></i>
                  Download official PDF circulars &amp; images
                </div>
              </div>
            </div>
          </div>

          {/* Portal Cards */}
          <div className="row g-4 mt-3">
            <div className="col-md-6">
              <div className="portal-card portal-card-student p-4 h-100 d-flex flex-column">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="portal-icon-box portal-icon-student">
                    <i className="bi bi-mortarboard-fill"></i>
                  </div>
                  <div>
                    <h2 className="h4 fw-bold mb-0">Student Portal</h2>
                    <span className="small text-muted">
                      Read-Only Public Access
                    </span>
                  </div>
                </div>
                <p className="text-secondary mb-4 flex-grow-1">
                  Browse examination timetables, placement drives, workshops,
                  holidays, and department-specific announcements tailored for
                  students.
                </p>
                <div>
                  <Link to="/student" className="btn btn-primary px-4">
                    Open Student Portal
                    <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="portal-card portal-card-teacher p-4 h-100 d-flex flex-column">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="portal-icon-box portal-icon-teacher">
                    <i className="bi bi-person-workspace"></i>
                  </div>
                  <div>
                    <h2 className="h4 fw-bold mb-0">Teacher Portal</h2>
                    <span className="small text-muted">
                      Read-Only Faculty Access
                    </span>
                  </div>
                </div>
                <p className="text-secondary mb-4 flex-grow-1">
                  Access faculty circulars, academic meeting schedules,
                  college-wide notifications, and department updates without
                  logging in.
                </p>
                <div>
                  <Link
                    to="/teacher"
                    className="btn px-4 text-white"
                    style={{ backgroundColor: 'var(--cnb-teacher)' }}
                  >
                    Open Teacher Portal
                    <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Important / Pinned Announcements */}
      <section className="container pt-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">
            <i className="bi bi-pin-angle-fill text-warning me-2"></i>
            Important &amp; Pinned Announcements
          </h2>
        </div>

        <NoticeList
          notices={pinnedNotices}
          loading={loading}
          error={error}
          emptyMessage="No pinned announcements at the moment."
        />
      </section>

      {/* Recently Published Notices */}
      <section className="container pt-5 pb-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h4 fw-bold mb-0">
            <i className="bi bi-clock-history text-primary me-2"></i>
            Recently Published Notices
          </h2>
          <div className="d-flex gap-2">
            <Link to="/student" className="btn btn-sm btn-outline-primary">
              All Student Notices
            </Link>
            <Link to="/teacher" className="btn btn-sm btn-outline-success">
              All Teacher Notices
            </Link>
          </div>
        </div>

        <NoticeList
          notices={recentNotices}
          loading={loading}
          error={error}
          emptyMessage="No recently published notices available yet."
        />
      </section>
    </div>
  );
}
