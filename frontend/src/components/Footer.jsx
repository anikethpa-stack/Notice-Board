import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer py-4 mt-5">
      <div className="container">
        <div className="row gy-3 align-items-center">
          <div className="col-md-7">
            <div className="d-flex align-items-center gap-2 fw-semibold text-white">
              <i className="bi bi-mortarboard-fill text-warning"></i>
              <span>
                RV College of Engineering &mdash; Department of MCA
              </span>
            </div>
            <p className="small mb-0 mt-1 text-light opacity-75">
              Master of Computer Applications (Est. 1997 &bull; NBA Accredited
              &bull; Affiliated to VTU) &bull; Mysuru Road, Bengaluru &ndash;
              560059
            </p>
          </div>
          <div className="col-md-5 text-md-end">
            <div className="d-flex flex-wrap justify-content-md-end gap-3 small mb-1">
              <Link to="/" className="text-decoration-none">
                Home
              </Link>
              <Link to="/student" className="text-decoration-none">
                MCA Student Portal
              </Link>
              <Link to="/teacher" className="text-decoration-none">
                MCA Faculty Portal
              </Link>
              <a
                href="https://rvce.edu.in/department/mca/main_department/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-decoration-none"
              >
                RVCE MCA Site
              </a>
              <Link to="/admin/login" className="text-decoration-none">
                Admin Login
              </Link>
            </div>
            <p className="small mb-0 text-light opacity-75">
              &copy; {currentYear} RVCE Department of MCA Notice Board
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
