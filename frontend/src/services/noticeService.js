import api from './api';

export async function fetchPublicNotices(params = {}) {
  const response = await api.get('/notices', { params });
  return response.data;
}

export async function fetchStudentNotices(params = {}) {
  const response = await api.get('/notices/student', { params });
  return response.data;
}

export async function fetchTeacherNotices(params = {}) {
  const response = await api.get('/notices/teacher', { params });
  return response.data;
}

export async function fetchPublicNoticeById(id) {
  const response = await api.get(`/notices/${id}`);
  return response.data;
}

export async function fetchAdminNotices(params = {}) {
  const response = await api.get('/notices/admin/all', { params });
  return response.data;
}

export async function fetchAdminStats() {
  const response = await api.get('/notices/admin/stats');
  return response.data;
}

export async function fetchAdminNoticeById(id) {
  const response = await api.get(`/notices/admin/${id}`);
  return response.data;
}

export async function createNotice(formData) {
  const response = await api.post('/notices', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function updateNotice(id, formData) {
  const response = await api.put(`/notices/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteNotice(id) {
  const response = await api.delete(`/notices/${id}`);
  return response.data;
}

export async function toggleNoticePublish(id, status) {
  const response = await api.patch(`/notices/${id}/publish`, { status });
  return response.data;
}

export async function toggleNoticePin(id, isPinned) {
  const response = await api.patch(`/notices/${id}/pin`, {
    is_pinned: isPinned,
  });
  return response.data;
}

export async function openProtectedAttachment(attachmentUrl) {
  const normalizedUrl = attachmentUrl.startsWith('/api')
    ? attachmentUrl.slice(4)
    : attachmentUrl;
  const response = await api.get(normalizedUrl, { responseType: 'blob' });
  const blobUrl = URL.createObjectURL(response.data);
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}
