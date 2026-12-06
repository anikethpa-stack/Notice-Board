import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import NoticeForm from '../components/NoticeForm';
import { extractErrorMessage } from '../services/api';
import { fetchAdminNoticeById, updateNotice } from '../services/noticeService';

export default function EditNotice() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadNotice() {
      setLoading(true);
      setLoadError('');
      try {
        const res = await fetchAdminNoticeById(id);
        if (active) {
          setNotice(res.notice);
        }
      } catch (err) {
        if (active) {
          setLoadError(extractErrorMessage(err, 'Failed to load notice.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadNotice();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleUpdate(formData) {
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await updateNotice(id, formData);
      navigate('/admin/dashboard', {
        state: { success: res.message || 'Notice updated successfully.' },
      });
    } catch (err) {
      setSubmitError(extractErrorMessage(err, 'Failed to update notice.'));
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
              <h1 className="h3 fw-bold mb-1">Edit Notice #{id}</h1>
              <p className="text-muted small mb-0">
                Update announcement details, schedule, audience, or attachment.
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
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading notice...</span>
                </div>
              </div>
            ) : loadError ? (
              <div className="alert alert-danger mb-0">{loadError}</div>
            ) : (
              <NoticeForm
                initialValues={notice}
                onSubmit={handleUpdate}
                submitting={submitting}
                submitLabel="Save Changes"
                serverError={submitError}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
