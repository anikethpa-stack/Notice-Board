import React from 'react';
import { NOTICE_DEPARTMENTS } from '../constants/noticeConstants';

export default function DepartmentFilter({ value, onChange }) {
  return (
    <select
      className="form-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by MCA batch or track"
    >
      <option value="All">All MCA Batches &amp; Tracks</option>
      {NOTICE_DEPARTMENTS.map((dept) => (
        <option key={dept} value={dept}>
          {dept}
        </option>
      ))}
    </select>
  );
}
