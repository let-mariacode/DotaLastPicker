import React from 'react';
import PropTypes from 'prop-types';
import { POSITIONS } from '../../constants/positions';
import { classNames } from '../../utils/classNames';
import './PositionSelector.css';

const PositionSelector = ({ selectedPosition, onPositionSelect }) => {
  return (
    <div className="position-section">
      <h2 className="section-title">Select Your Position</h2>
      <div className="position-buttons">
        {POSITIONS.map((position) => (
          <button
            key={position.id}
            type="button"
            className={classNames('position-btn', {
              'active': selectedPosition === position.id
            })}
            onClick={() => onPositionSelect(position.id)}
          >
            <span className="position-number">Pos {position.id}</span>
            <span className="position-label">{position.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

PositionSelector.propTypes = {
  selectedPosition: PropTypes.number,
  onPositionSelect: PropTypes.func.isRequired
};

export default PositionSelector;
