import React from 'react';
import PropTypes from 'prop-types';
import { classNames } from '../../utils/classNames';
import BestExamplesSearch from '../BestExamplesSearch';
import { ROLES } from '../../constants/bestExamples';
import './BestExamplesFilters.css';

function BestExamplesFilters({
  search,
  onSearchChange,
  onSelectHero,
  searchResults,
  isLoading,
  error,
  isInitialized,
  roleFilter,
  onRoleFilterChange
}) {
  return (
    <section className="best-examples-filters">
      <h2 className="best-examples-filters-heading">
        <span className="best-examples-filters-icon" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        Filters
      </h2>
      <div className="best-examples-filters-row">
        <span className="best-examples-label">Search Hero or Player</span>
        <BestExamplesSearch
          value={search}
          onChange={onSearchChange}
          searchResults={searchResults}
          isLoading={isLoading}
          error={error}
          isInitialized={isInitialized}
          onSelectHero={onSelectHero}
        />
      </div>
      <div className="best-examples-filters-row">
        <span className="best-examples-label">Role</span>
        <div className="best-examples-chips">
          {ROLES.map((role) => (
            <button
              key={role}
              type="button"
              className={classNames('best-examples-chip', { active: roleFilter === role })}
              onClick={() => onRoleFilterChange(role)}
            >
              {role}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

BestExamplesFilters.propTypes = {
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  onSelectHero: PropTypes.func.isRequired,
  searchResults: PropTypes.array.isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  isInitialized: PropTypes.bool.isRequired,
  roleFilter: PropTypes.string.isRequired,
  onRoleFilterChange: PropTypes.func.isRequired
};

export default BestExamplesFilters;
