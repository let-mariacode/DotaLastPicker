import React from 'react';
import PropTypes from 'prop-types';
import { HERO_TYPES, HERO_TYPE_LABELS } from '../../constants/heroTypes';
import { classNames } from '../../utils/classNames';
import './HeroTypeToggle.css';

const HeroTypeToggle = ({ selectedType, onTypeChange }) => {
  return (
    <div className="hero-type-toggles">
      <button
        type="button"
        className={classNames('hero-type-btn', {
          'active enemy': selectedType === HERO_TYPES.ENEMY
        })}
        onClick={() => onTypeChange(HERO_TYPES.ENEMY)}
      >
        {HERO_TYPE_LABELS[HERO_TYPES.ENEMY]}
      </button>
      <button
        type="button"
        className={classNames('hero-type-btn', {
          'active ally': selectedType === HERO_TYPES.ALLY
        })}
        onClick={() => onTypeChange(HERO_TYPES.ALLY)}
      >
        {HERO_TYPE_LABELS[HERO_TYPES.ALLY]}
      </button>
    </div>
  );
};

HeroTypeToggle.propTypes = {
  selectedType: PropTypes.oneOf([HERO_TYPES.ENEMY, HERO_TYPES.ALLY]).isRequired,
  onTypeChange: PropTypes.func.isRequired
};

export default HeroTypeToggle;
