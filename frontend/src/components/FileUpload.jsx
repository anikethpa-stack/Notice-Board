import React, { useRef, useState } from 'react';
import { isImageFile, isPdfFile } from '../constants/noticeConstants';
import { extractErrorMessage } from '../services/api';
import { openProtectedAttachment } from '../services/noticeService';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export default function FileUpload({
  selectedFile,
  onFileSelect,
  existingAttachmentName = null,
  existingAttachmentUrl = null,
  removeExisting = false,
  onToggleRemoveExisting,
}) {
  const inputRef = useRef(null);
  const [validationError, setValidationError] = useState('');
  const [openingAttachment, setOpeningAttachment] = useState(false);

  async function handleViewExisting() {
    if (!existingAttachmentUrl) return;
    setOpeningAttachment(true);
    setValidationError('');
    try {
      await openProtectedAttachment(existingAttachmentUrl);
    } catch (err) {
      setValidationError(
        extractErrorMessage(err, 'Failed to open existing attachment.')
      );
    } finally {
      setOpeningAttachment(false);
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setValidationError('');

    if (!file) {
      onFileSelect(null);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const validExt =
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.png');
    const validMime = ALLOWED_MIME_TYPES.includes(file.type);

    if (!validExt || !validMime) {
      setValidationError(
        'Invalid file type. Please choose a PDF, JPG, JPEG, or PNG file.'
      );
      event.target.value = '';
      onFileSelect(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError('File exceeds the 5 MB maximum size limit.');
      event.target.value = '';
      onFileSelect(null);
      return;
    }

    onFileSelect(file);
  }

  function handleClearNewFile() {
    setValidationError('');
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onFileSelect(null);
  }

  return (
    <div>
      <div className="file-dropzone p-3 text-center">
        <i className="bi bi-cloud-arrow-up fs-2 text-primary d-block mb-1"></i>
        <label htmlFor="noticeAttachmentInput" className="form-label fw-medium mb-1">
          Attach PDF or Image (Optional)
        </label>
        <p className="text-muted small mb-2">
          Allowed formats: PDF, JPG, JPEG, PNG &bull; Max size: 5 MB
        </p>
        <input
          ref={inputRef}
          id="noticeAttachmentInput"
          type="file"
          className="form-control form-control-sm"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={handleFileChange}
        />
      </div>

      {validationError && (
        <div className="text-danger small mt-2">
          <i className="bi bi-exclamation-circle me-1"></i>
          {validationError}
        </div>
      )}

      {selectedFile && (
        <div className="alert alert-info py-2 px-3 mt-2 mb-0 d-flex justify-content-between align-items-center">
          <div className="small text-truncate me-2">
            <i className="bi bi-paperclip me-1"></i>
            <strong>Selected:</strong> {selectedFile.name} (
            {(selectedFile.size / 1024).toFixed(1)} KB)
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={handleClearNewFile}
          >
            Clear
          </button>
        </div>
      )}

      {!selectedFile && existingAttachmentName && !removeExisting && (
        <div className="alert alert-light border py-2 px-3 mt-2 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="small">
            <i
              className={`bi ${
                isPdfFile(existingAttachmentName)
                  ? 'bi-file-earmark-pdf text-danger'
                  : isImageFile(existingAttachmentName)
                  ? 'bi-file-earmark-image text-primary'
                  : 'bi-paperclip'
              } me-1`}
            ></i>
            <strong>Current Attachment:</strong>{' '}
            {existingAttachmentUrl ? (
              <button
                type="button"
                className="btn btn-link btn-sm p-0 align-baseline text-decoration-none"
                onClick={handleViewExisting}
                disabled={openingAttachment}
              >
                {openingAttachment ? 'Opening...' : existingAttachmentName}
              </button>
            ) : (
              existingAttachmentName
            )}
          </div>
          {onToggleRemoveExisting && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => onToggleRemoveExisting(true)}
            >
              <i className="bi bi-trash me-1"></i>
              Remove Attachment
            </button>
          )}
        </div>
      )}

      {!selectedFile && existingAttachmentName && removeExisting && (
        <div className="alert alert-warning py-2 px-3 mt-2 mb-0 d-flex justify-content-between align-items-center">
          <span className="small">
            Existing attachment will be removed when you save changes.
          </span>
          {onToggleRemoveExisting && (
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={() => onToggleRemoveExisting(false)}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
