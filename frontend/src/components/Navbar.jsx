import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, admin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-2 text-white"
            style={{
              width: '36px',
              height: '36px',
              backgroundColor: 'var(--cnb-navy)',
            }}
          >
            <i className="bi bi-megaphone-fill"></i>
          </span>
          <span className="navbar-brand-title">College Notice Board</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-lg-1">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/student">
                <i className="bi bi-mortarboard me-1 text-primary"></i>
                Student Portal
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/teacher">
                <i className="bi bi-person-workspace me-1 text-success"></i>
                Teacher Portal
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/admin/dashboard"
                  className="btn btn-outline-primary btn-sm"
                >
                  <i className="bi bi-speedometer2 me-1"></i>
                  Admin ({admin?.username})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline-danger btn-sm"
                >
                  <i className="bi bi-box-arrow-right me-1"></i>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/admin/login" className="btn btn-primary btn-sm px-3">
                <i className="bi bi-shield-lock me-1"></i>
                Admin Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
