import React from 'react';
import { NOTICE_DEPARTMENTS } from '../constants/noticeConstants';

export default function DepartmentFilter({ value, onChange }) {
  return (
    <select
      className="form-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by department"
    >
      <option value="All">All Departments (Show All)</option>
      {NOTICE_DEPARTMENTS.map((dept) => (
        <option key={dept} value={dept}>
          {dept === 'College-Wide' ? 'College-Wide Only' : dept}
        </option>
      ))}
    </select>
  );
}
