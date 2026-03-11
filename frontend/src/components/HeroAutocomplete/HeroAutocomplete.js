import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useHeroSearch } from '../../hooks/useHeroSearch';
import { getHeroDisplayName } from '../../services/opendotaApi';
import HeroIcon from '../HeroIcon';
import './HeroAutocomplete.css';

const HeroAutocomplete = ({ onSelectHero, selectedHeroes = [], disabled = false }) => {
  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const { searchResults, isLoading, error, isInitialized } = useHeroSearch(inputValue);

  const availableResults = searchResults.filter(
    hero => !selectedHeroes.some(selected => 
      (typeof selected === 'object' ? selected.id : selected) === hero.id
    )
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    setIsOpen(value.length > 0);
    setHighlightedIndex(-1);
  };

  const handleSelectHero = (hero) => {
    onSelectHero(hero);
    setInputValue('');
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || availableResults.length === 0) {
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev =>
          prev < availableResults.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < availableResults.length) {
          handleSelectHero(availableResults[highlightedIndex]);
        } else if (availableResults.length > 0) {
          handleSelectHero(availableResults[0]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
      default:
        break;
    }
  };

  const handleFocus = () => {
    if (inputValue.length > 0 && availableResults.length > 0) {
      setIsOpen(true);
    }
  };

  return (
    <div className="hero-autocomplete">
      <div className="hero-autocomplete-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          className="hero-autocomplete-input"
          placeholder="Type hero name..."
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          disabled={disabled || !isInitialized}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls="hero-autocomplete-listbox"
        />
        {isLoading && (
          <div className="hero-autocomplete-loading" aria-label="Loading heroes">
            <div className="spinner"></div>
          </div>
        )}
      </div>

      {error && (
        <div className="hero-autocomplete-error" role="alert">
          {error}
        </div>
      )}

      {isOpen && availableResults.length > 0 && (
        <div
          ref={dropdownRef}
          id="hero-autocomplete-listbox"
          className="hero-autocomplete-dropdown"
          role="listbox"
        >
          {availableResults.map((hero, index) => {
            const heroName = getHeroDisplayName(hero);
            const isHighlighted = index === highlightedIndex;

            return (
              <div
                key={hero.id || heroName}
                className={`hero-autocomplete-item ${isHighlighted ? 'highlighted' : ''}`}
                onClick={() => handleSelectHero(hero)}
                onMouseEnter={() => setHighlightedIndex(index)}
                role="option"
                aria-selected={isHighlighted}
              >
                <div className="hero-autocomplete-item-icon-wrapper">
                  <HeroIcon hero={hero} alt={`${heroName} icon`} size={64} />
                </div>
                <span className="hero-autocomplete-item-name">{heroName}</span>
              </div>
            );
          })}
        </div>
      )}

      {isOpen && inputValue.length > 0 && availableResults.length === 0 && !isLoading && (
        <div className="hero-autocomplete-no-results">
          No heroes found matching "{inputValue}"
        </div>
      )}
    </div>
  );
};

HeroAutocomplete.propTypes = {
  onSelectHero: PropTypes.func.isRequired,
  selectedHeroes: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.object,
      PropTypes.number
    ])
  ),
  disabled: PropTypes.bool
};

export default HeroAutocomplete;
