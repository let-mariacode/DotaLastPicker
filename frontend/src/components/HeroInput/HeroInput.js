import React from 'react';
import PropTypes from 'prop-types';
import HeroAutocomplete from '../HeroAutocomplete';
import './HeroInput.css';

const HeroInput = ({ onAddHero, selectedHeroes = [] }) => {
  return (
    <div className="hero-input-wrapper">
      <HeroAutocomplete
        onSelectHero={onAddHero}
        selectedHeroes={selectedHeroes}
      />
    </div>
  );
};

HeroInput.propTypes = {
  onAddHero: PropTypes.func.isRequired,
  selectedHeroes: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.object,
      PropTypes.number
    ])
  )
};

export default HeroInput;
