import React from 'react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search MCA notices by title, keyword, or semester...',
}) {
  return (
    <div className="input-group">
      <span className="input-group-text bg-white border-end-0 text-muted">
        <i className="bi bi-search"></i>
      </span>
      <input
        type="text"
        className="form-control border-start-0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search notices"
      />
      {value && (
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => onChange('')}
          title="Clear search"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      )}
    </div>
  );
}
