import React from 'react';
import PropTypes from 'prop-types';
import './MacroPuzzleProgress.css';

function MacroPuzzleProgress({ completedCount, totalQuestions, score }) {
  return (
    <div className="macro-puzzle-progress-wrap">
      <span className="macro-puzzle-progress-label">Progress</span>
      <div className="macro-puzzle-progress-bar">
        <div
          className="macro-puzzle-progress-fill"
          style={{ width: `${(completedCount / totalQuestions) * 100}%` }}
        />
      </div>
      <span className="macro-puzzle-progress-text">
        {completedCount}/{totalQuestions} completed
      </span>
      <p className="macro-puzzle-score">Score: {score}/{totalQuestions}</p>
    </div>
  );
}

MacroPuzzleProgress.propTypes = {
  completedCount: PropTypes.number.isRequired,
  totalQuestions: PropTypes.number.isRequired,
  score: PropTypes.number.isRequired,
};

export default MacroPuzzleProgress;
