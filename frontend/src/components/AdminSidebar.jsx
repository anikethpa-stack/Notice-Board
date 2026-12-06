import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminSidebar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login');
  }

  return (
    <aside className="admin-sidebar p-3">
      <div className="border-bottom pb-3 mb-3">
        <div className="small text-muted text-uppercase fw-semibold">
          Administrator
        </div>
        <div className="fw-bold text-dark mt-1">
          <i className="bi bi-person-badge me-2 text-primary"></i>
          {admin?.username || 'Admin'}
        </div>
        <div className="small text-muted text-truncate">{admin?.email}</div>
      </div>

      <nav className="nav flex-column gap-1">
        <NavLink className="nav-link" to="/admin/dashboard" end>
          <i className="bi bi-speedometer2 me-2"></i>
          Dashboard Overview
        </NavLink>
        <NavLink className="nav-link" to="/admin/notices/create">
          <i className="bi bi-plus-circle me-2"></i>
          Create Notice
        </NavLink>
        <hr className="my-2" />
        <NavLink className="nav-link" to="/student">
          <i className="bi bi-mortarboard me-2"></i>
          View MCA Student Portal
        </NavLink>
        <NavLink className="nav-link" to="/teacher">
          <i className="bi bi-person-workspace me-2"></i>
          View MCA Faculty Portal
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline-danger btn-sm mt-3 w-100 text-start px-3"
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </nav>
    </aside>
  );
}
