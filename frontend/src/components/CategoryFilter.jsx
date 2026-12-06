import React from 'react';
import { NOTICE_CATEGORIES } from '../constants/noticeConstants';

export default function CategoryFilter({ value, onChange }) {
  return (
    <select
      className="form-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by category"
    >
      <option value="All">All Categories</option>
      {NOTICE_CATEGORIES.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  );
}
