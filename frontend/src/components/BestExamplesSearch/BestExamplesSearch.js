import React, { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useClickOutside } from '../../hooks/useClickOutside';
import { getHeroDisplayName } from '../../services/opendotaApi';
import HeroIcon from '../HeroIcon';
import './BestExamplesSearch.css';

function BestExamplesSearch({
  value,
  onChange,
  searchResults,
  isLoading,
  error,
  isInitialized,
  onSelectHero
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const wrapRef = useRef(null);

  const closeDropdown = useCallback(() => setDropdownOpen(false), []);
  useClickOutside(wrapRef, closeDropdown);

  const handleChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    setDropdownOpen(newValue.trim().length > 0);
  };

  const handleSelectHero = (hero) => {
    onSelectHero(hero);
    setDropdownOpen(false);
  };

  const showDropdown =
    dropdownOpen && value.trim().length > 0 && searchResults.length > 0;

  return (
    <div className="best-examples-search-wrap" ref={wrapRef}>
      <div className="best-examples-search-input-wrapper">
        <input
          type="text"
          className="best-examples-search"
          placeholder="Type hero or player name..."
          value={value}
          onChange={handleChange}
          onFocus={() => value.trim().length > 0 && setDropdownOpen(true)}
          disabled={!isInitialized}
        />
        {isLoading && (
          <div className="best-examples-search-spinner" aria-hidden />
        )}
      </div>
      {error && (
        <div className="best-examples-search-error" role="alert">
          {error}
        </div>
      )}
      {showDropdown && (
        <div className="best-examples-search-dropdown" role="listbox">
          {searchResults.map((hero) => (
            <div
              key={hero.id}
              className="best-examples-search-dropdown-item"
              onClick={() => handleSelectHero(hero)}
              role="option"
              aria-selected={false}
            >
              <div className="best-examples-search-dropdown-icon">
                <HeroIcon hero={hero} alt="" size={48} />
              </div>
              <span className="best-examples-search-dropdown-name">
                {getHeroDisplayName(hero)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

BestExamplesSearch.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  searchResults: PropTypes.arrayOf(PropTypes.object).isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  isInitialized: PropTypes.bool.isRequired,
  onSelectHero: PropTypes.func.isRequired
};

export default BestExamplesSearch;
