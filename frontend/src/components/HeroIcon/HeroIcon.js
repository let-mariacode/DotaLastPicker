import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { getHeroIconUrl } from '../../services/opendotaApi';
import './HeroIcon.css';

const HeroIcon = ({ hero, alt = '', className = '', size = 32 }) => {
  const [hasError, setHasError] = useState(false);
  
  const iconUrl = getHeroIconUrl(hero);

  const handleError = () => {
    setHasError(true);
  };

  if (!iconUrl || hasError) {
    const displayName = typeof hero === 'object' ? (hero.localized_name || hero.name || '?') : hero || '?';
    const initial = displayName.charAt(0).toUpperCase();
    
    return (
      <div 
        className={`hero-icon-placeholder ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="hero-icon-placeholder-text">{initial}</span>
      </div>
    );
  }

  return (
    <img
      src={iconUrl}
      alt={alt || `Hero icon`}
      className={`hero-icon ${className}`}
      style={{ width: size, height: size }}
      loading="lazy"
      onError={handleError}
    />
  );
};

HeroIcon.propTypes = {
  hero: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.object
  ]).isRequired,
  alt: PropTypes.string,
  className: PropTypes.string,
  size: PropTypes.number
};

export default HeroIcon;
