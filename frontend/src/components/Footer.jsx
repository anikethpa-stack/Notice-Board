import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer py-4 mt-5">
      <div className="container">
        <div className="row gy-3 align-items-center">
          <div className="col-md-6">
            <div className="d-flex align-items-center gap-2 fw-semibold text-dark">
              <i className="bi bi-building text-primary"></i>
              <span>College Notice Board</span>
            </div>
            <p className="text-muted small mb-0 mt-1">
              Department of Computer Applications &amp; Engineering — Official
              Digital Announcement System for Students and Faculty.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <div className="d-flex flex-wrap justify-content-md-end gap-3 small mb-1">
              <Link to="/" className="text-decoration-none text-secondary">
                Home
              </Link>
              <Link
                to="/student"
                className="text-decoration-none text-secondary"
              >
                Student Portal
              </Link>
              <Link
                to="/teacher"
                className="text-decoration-none text-secondary"
              >
                Teacher Portal
              </Link>
              <Link
                to="/admin/login"
                className="text-decoration-none text-secondary"
              >
                Admin Login
              </Link>
            </div>
            <p className="text-muted small mb-0">
              &copy; {currentYear} College Notice Board. Academic PBL Project.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
