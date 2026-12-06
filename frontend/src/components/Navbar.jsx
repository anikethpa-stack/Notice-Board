import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RvceEmblem() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" stroke="#2c3036" strokeWidth="2.5" fill="#ffffff" />
      <circle cx="32" cy="32" r="24" stroke="#2c3036" strokeWidth="1.5" />
      <path
        d="M20 20H44V35C44 43 32 49 32 49C32 49 20 43 20 35V20Z"
        stroke="#2c3036"
        strokeWidth="2"
        fill="#ffffff"
      />
      <line x1="32" y1="20" x2="32" y2="48" stroke="#2c3036" strokeWidth="1.5" />
      <text
        x="26"
        y="35"
        textAnchor="middle"
        fill="#2c3036"
        fontSize="11"
        fontWeight="700"
        fontFamily="Georgia, serif"
      >
        R
      </text>
      <text
        x="38"
        y="35"
        textAnchor="middle"
        fill="#2c3036"
        fontSize="11"
        fontWeight="700"
        fontFamily="Georgia, serif"
      >
        V
      </text>
    </svg>
  );
}

export default function Navbar() {
  const { isAuthenticated, admin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="sticky-top bg-white border-bottom shadow-sm">
      <nav className="navbar navbar-expand-lg navbar-light bg-white py-2">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
            <RvceEmblem />
            <span className="d-flex flex-column lh-sm">
              <span className="navbar-brand-title fs-6">
                RV College of Engineering&reg;
              </span>
              <span
                className="fw-semibold"
                style={{ fontSize: '0.76rem', color: 'var(--rvce-orange)' }}
              >
                Department of MCA &bull; Notice Board
              </span>
            </span>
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
                <NavLink className="nav-link fw-medium text-nowrap" to="/" end>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link fw-medium text-nowrap" to="/student">
                  <i
                    className="bi bi-mortarboard me-1"
                    style={{ color: 'var(--rvce-orange)' }}
                  ></i>
                  MCA Student Portal
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link fw-medium text-nowrap" to="/teacher">
                  <i
                    className="bi bi-person-workspace me-1"
                    style={{ color: 'var(--rvce-blue)' }}
                  ></i>
                  MCA Faculty Portal
                </NavLink>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-2 text-nowrap">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    className="btn btn-outline-dark btn-sm"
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
                <Link
                  to="/admin/login"
                  className="btn btn-rvce-charcoal btn-sm px-3"
                >
                  <i className="bi bi-shield-lock me-1"></i>
                  Faculty / Admin Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
