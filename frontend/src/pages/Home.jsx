import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NoticeList from '../components/NoticeList';
import { extractErrorMessage } from '../services/api';
import { fetchPublicNotices } from '../services/noticeService';

const MCA_HIGHLIGHTS = [
  {
    icon: 'bi-mortarboard-fill',
    title: '2-Year MCA Programme',
    detail: 'Semester I–IV circulars, timetables & academic calendars',
  },
  {
    icon: 'bi-briefcase-fill',
    title: 'MCA Placement Cell',
    detail: 'Campus drives, internship schedules & pre-placement talks',
  },
  {
    icon: 'bi-journal-check',
    title: 'Exam & Evaluation',
    detail: 'CIE, SEE, lab internals & VTU/Autonomous exam updates',
  },
  {
    icon: 'bi-cpu-fill',
    title: 'Labs, XR & Research',
    detail: 'Project reviews, workshops, seminars & Ph.D. notices',
  },
];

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
      {/* RVCE MCA Department Header (Matches rvce.edu.in/department/mca) */}
      <section className="hero-banner pt-5 pb-4">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-7">
              <h1 className="h1 rvce-serif-heading text-uppercase mb-3">
                Department of Master of Computer Applications
              </h1>

              <div className="mb-3">
                <span className="rvce-orange-bar rounded-1">
                  &#9656;&#9656;&#9656;&#9656;&#9656;
                </span>
              </div>

              <div className="small text-muted mb-3">
                <span>Home</span>
                <span className="mx-2">/</span>
                <span className="fw-medium text-dark">MCA Notice Board</span>
                <span className="mx-2">&bull;</span>
                <a
                  href="https://rvce.edu.in/department/mca/main_department/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-decoration-none fw-medium"
                  style={{ color: 'var(--rvce-blue)' }}
                >
                  Official Department Page
                  <i className="bi bi-box-arrow-up-right ms-1"></i>
                </a>
              </div>

              <p className="text-secondary mb-0">
                Official digital notice board for RVCE MCA students and faculty
                &mdash; access semester timetables, exam circulars, placement
                updates, lab notices, and department announcements without
                logging in.
              </p>
            </div>

            <div className="col-lg-5">
              <div className="rvce-stats-pill p-4">
                <div className="row text-center align-items-center">
                  <div className="col-md-4 rvce-stats-divider">
                    <div className="small text-light opacity-75 mb-1">
                      Approved Intake
                    </div>
                    <div className="rvce-stats-value">120</div>
                  </div>
                  <div className="col-md-4 rvce-stats-divider">
                    <div className="small text-light opacity-75 mb-1">
                      Duration
                    </div>
                    <div className="rvce-stats-value">2 Years</div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-light opacity-75 mb-1">
                      Approval
                    </div>
                    <div className="rvce-stats-value">
                      <i className="bi bi-patch-check-fill me-1"></i>
                      NBA
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Portal Cards */}
          <div className="row g-4 mt-4">
            <div className="col-md-6">
              <div className="portal-card portal-card-student p-4 h-100 d-flex flex-column">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="portal-icon-box portal-icon-student">
                    <i className="bi bi-mortarboard-fill"></i>
                  </div>
                  <div>
                    <h2 className="h4 fw-bold mb-0">MCA Student Portal</h2>
                    <span className="small text-muted">
                      Semesters I–IV &bull; Read-Only Public Access
                    </span>
                  </div>
                </div>
                <p className="text-secondary mb-4 flex-grow-1">
                  Browse MCA examination timetables, placement &amp; internship
                  drives, lab schedules, workshops, and semester-wise
                  department notices.
                </p>
                <div>
                  <Link to="/student" className="btn btn-rvce-orange px-4">
                    Open MCA Student Portal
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
                    <h2 className="h4 fw-bold mb-0">MCA Faculty Portal</h2>
                    <span className="small text-muted">
                      Department of MCA &bull; Read-Only Faculty Access
                    </span>
                  </div>
                </div>
                <p className="text-secondary mb-4 flex-grow-1">
                  Access MCA faculty circulars, BoS &amp; academic meeting
                  notices, exam duty schedules, and RVCE institutional updates
                  without logging in.
                </p>
                <div>
                  <Link to="/teacher" className="btn btn-rvce-blue px-4">
                    Open MCA Faculty Portal
                    <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="rvce-blue-accent-strip"></div>

      {/* MCA Department Quick Highlights */}
      <section className="container pt-4">
        <div className="row g-3">
          {MCA_HIGHLIGHTS.map((item) => (
            <div className="col-sm-6 col-lg-3" key={item.title}>
              <div className="mca-highlight-pill p-3 h-100">
                <div className="fw-semibold small mb-1 text-dark">
                  <i
                    className={`bi ${item.icon} me-2`}
                    style={{ color: 'var(--rvce-orange)' }}
                  ></i>
                  {item.title}
                </div>
                <div className="text-muted small">{item.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Important / Pinned Announcements */}
      <section className="container pt-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">
            <i
              className="bi bi-pin-angle-fill me-2"
              style={{ color: 'var(--rvce-orange)' }}
            ></i>
            Important &amp; Pinned MCA Announcements
          </h2>
        </div>

        <NoticeList
          notices={pinnedNotices}
          loading={loading}
          error={error}
          emptyMessage="No pinned MCA announcements at the moment."
        />
      </section>

      {/* Recently Published Notices */}
      <section className="container pt-5 pb-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h4 fw-bold mb-0">
            <i
              className="bi bi-clock-history me-2"
              style={{ color: 'var(--rvce-blue)' }}
            ></i>
            Recently Published MCA Notices
          </h2>
          <div className="d-flex gap-2">
            <Link to="/student" className="btn btn-sm btn-outline-dark">
              All MCA Student Notices
            </Link>
            <Link to="/teacher" className="btn btn-sm btn-outline-primary">
              All MCA Faculty Notices
            </Link>
          </div>
        </div>

        <NoticeList
          notices={recentNotices}
          loading={loading}
          error={error}
          emptyMessage="No recently published MCA notices available yet."
        />
      </section>
    </div>
  );
}
