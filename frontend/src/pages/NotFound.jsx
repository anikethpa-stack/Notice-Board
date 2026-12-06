import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5 text-center">
      <div className="bg-white border rounded-3 p-5 mx-auto" style={{ maxWidth: '520px' }}>
        <i className="bi bi-signpost-split fs-1 text-primary d-block mb-3"></i>
        <h1 className="h2 fw-bold mb-2">404 — Page Not Found</h1>
        <p className="text-muted mb-4">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/" className="btn btn-primary">
            Go to Home
          </Link>
          <Link to="/student" className="btn btn-outline-primary">
            Student Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
