import React from 'react';
import '../styles/SearchBar.css';

const SearchBar = ({ searchTerm, onSearch }) => {
  return (
    <div className="search-container">
      <input
        type="text"
        className="search-input"
        placeholder="Search by name, email, or course..."
        value={searchTerm}
        onChange={(e) => onSearch(e.target.value)}
      />
      <span className="search-icon">🔍</span>
    </div>
  );
};

export default SearchBar;