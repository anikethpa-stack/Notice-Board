import React, { useState } from 'react';
import {
  NOTICE_AUDIENCES,
  NOTICE_CATEGORIES,
  NOTICE_DEPARTMENTS,
  getTodayIsoDate,
} from '../constants/noticeConstants';
import FileUpload from './FileUpload';

export default function NoticeForm({
  initialValues = null,
  onSubmit,
  submitting = false,
  submitLabel = 'Save Notice',
  serverError = '',
}) {
  const today = getTodayIsoDate();

  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(
    initialValues?.description || ''
  );
  const [category, setCategory] = useState(
    initialValues?.category || NOTICE_CATEGORIES[0]
  );
  const [audience, setAudience] = useState(
    initialValues?.audience || 'Everyone'
  );
  const [department, setDepartment] = useState(
    initialValues?.department || NOTICE_DEPARTMENTS[0]
  );
  const [publishDate, setPublishDate] = useState(
    initialValues?.publish_date || today
  );
  const [expiryDate, setExpiryDate] = useState(
    initialValues?.expiry_date || ''
  );
  const [status, setStatus] = useState(initialValues?.status || 'published');
  const [isPinned, setIsPinned] = useState(
    Boolean(initialValues?.is_pinned)
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (trimmedTitle.length < 3) {
      setValidationError('Notice title must be at least 3 characters long.');
      return;
    }

    if (trimmedDesc.length < 10) {
      setValidationError(
        'Notice description must be at least 10 characters long.'
      );
      return;
    }

    if (!publishDate || !expiryDate) {
      setValidationError('Both publish date and expiry date are required.');
      return;
    }

    if (expiryDate < publishDate) {
      setValidationError(
        'Expiry date cannot be earlier than the publish date.'
      );
      return;
    }

    const formData = new FormData();
    formData.append('title', trimmedTitle);
    formData.append('description', trimmedDesc);
    formData.append('category', category);
    formData.append('audience', audience);
    formData.append('department', department);
    formData.append('publish_date', publishDate);
    formData.append('expiry_date', expiryDate);
    formData.append('status', status);
    formData.append('is_pinned', String(isPinned));

    if (selectedFile) {
      formData.append('attachment', selectedFile);
    } else if (removeExisting) {
      formData.append('remove_attachment', 'true');
    }

    onSubmit(formData);
  }

  const displayError = validationError || serverError;

  return (
    <form onSubmit={handleSubmit} noValidate>
      {displayError && (
        <div className="alert alert-danger d-flex align-items-center" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          <div>{displayError}</div>
        </div>
      )}

      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="noticeTitle" className="form-label fw-semibold">
            Notice Title <span className="text-danger">*</span>
          </label>
          <input
            id="noticeTitle"
            type="text"
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., End-Semester Examination Schedule - May 2026"
            maxLength={255}
            required
          />
        </div>

        <div className="col-12">
          <label htmlFor="noticeDescription" className="form-label fw-semibold">
            Description <span className="text-danger">*</span>
          </label>
          <textarea
            id="noticeDescription"
            className="form-control"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide full announcement details, instructions, venue, or deadlines..."
            required
          ></textarea>
        </div>

        <div className="col-md-4">
          <label htmlFor="noticeCategory" className="form-label fw-semibold">
            Category <span className="text-danger">*</span>
          </label>
          <select
            id="noticeCategory"
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {NOTICE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label htmlFor="noticeAudience" className="form-label fw-semibold">
            Target Audience <span className="text-danger">*</span>
          </label>
          <select
            id="noticeAudience"
            className="form-select"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          >
            {NOTICE_AUDIENCES.map((aud) => (
              <option key={aud} value={aud}>
                {aud}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label htmlFor="noticeDepartment" className="form-label fw-semibold">
            MCA Track / Scope <span className="text-danger">*</span>
          </label>
          <select
            id="noticeDepartment"
            className="form-select"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            {!NOTICE_DEPARTMENTS.includes(department) && (
              <option value={department}>{department}</option>
            )}
            {NOTICE_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label htmlFor="publishDate" className="form-label fw-semibold">
            Publication Date <span className="text-danger">*</span>
          </label>
          <input
            id="publishDate"
            type="date"
            className="form-control"
            value={publishDate}
            onChange={(e) => setPublishDate(e.target.value)}
            required
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="expiryDate" className="form-label fw-semibold">
            Expiry Date <span className="text-danger">*</span>
          </label>
          <input
            id="expiryDate"
            type="date"
            className="form-control"
            value={expiryDate}
            min={publishDate || undefined}
            onChange={(e) => setExpiryDate(e.target.value)}
            required
          />
        </div>

        <div className="col-md-4">
          <label htmlFor="noticeStatus" className="form-label fw-semibold">
            Status <span className="text-danger">*</span>
          </label>
          <select
            id="noticeStatus"
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="published">Publish Immediately</option>
            <option value="draft">Save as Draft</option>
          </select>
        </div>

        <div className="col-12">
          <div className="form-check">
            <input
              id="isPinnedCheck"
              type="checkbox"
              className="form-check-input"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            <label htmlFor="isPinnedCheck" className="form-check-label fw-medium">
              <i className="bi bi-pin-angle-fill text-warning me-1"></i>
              Pin this notice as an important announcement
            </label>
          </div>
        </div>

        <div className="col-12">
          <FileUpload
            selectedFile={selectedFile}
            onFileSelect={setSelectedFile}
            existingAttachmentName={initialValues?.attachment_name}
            existingAttachmentUrl={initialValues?.attachment_url}
            removeExisting={removeExisting}
            onToggleRemoveExisting={setRemoveExisting}
          />
        </div>

        <div className="col-12 d-flex flex-wrap gap-2 pt-2">
          <button
            type="submit"
            className="btn btn-primary px-4"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Saving...
              </>
            ) : (
              <>
                <i className="bi bi-check2-circle me-2"></i>
                {submitLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
