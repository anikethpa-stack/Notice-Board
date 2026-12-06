import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import NoticeForm from '../components/NoticeForm';
import { extractErrorMessage } from '../services/api';
import { createNotice } from '../services/noticeService';

export default function CreateNotice() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(formData) {
    setSubmitting(true);
    setError('');
    try {
      const res = await createNotice(formData);
      navigate('/admin/dashboard', {
        state: { success: res.message || 'Notice created successfully.' },
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create notice.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-3">
          <AdminSidebar />
        </div>

        <div className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h1 className="h3 fw-bold mb-1">Create New Notice</h1>
              <p className="text-muted small mb-0">
                Publish a new announcement or save it as a draft for later.
              </p>
            </div>
            <Link
              to="/admin/dashboard"
              className="btn btn-outline-secondary btn-sm"
            >
              <i className="bi bi-arrow-left me-1"></i>
              Back to Dashboard
            </Link>
          </div>

          <div className="bg-white border rounded-3 p-4">
            <NoticeForm
              onSubmit={handleCreate}
              submitting={submitting}
              submitLabel="Create Notice"
              serverError={error}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
