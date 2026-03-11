import React from 'react';
import PropTypes from 'prop-types';
import './MacroPuzzleResults.css';

function MacroPuzzleResults({ score, totalQuestions, onTryAgain }) {
  const isPerfect = score === totalQuestions;
  const isGood = score >= 3 && score < totalQuestions;

  const resultsTitle = isPerfect
    ? 'Congratulations, Game Genius!'
    : isGood
      ? 'Good job!'
      : 'All puzzles completed!';
  const resultsSubtitle = isPerfect
    ? 'All puzzles completed!'
    : isGood
      ? 'You got most of them right.'
      : 'Review the topics and try again.';
  const resultsMessage = isPerfect
    ? 'You have an excellent understanding of macro-game!'
    : isGood
      ? "A bit more practice and you'll master macro decisions."
      : "Keep studying macro concepts — you'll get there!";
  const resultsEncourage = isPerfect
    ? 'Your strategic skills are at the highest level. Keep up the good work!'
    : isGood
      ? 'Try again to aim for a perfect score.'
      : 'Replay the puzzles to reinforce your knowledge.';

  return (
    <div className="macro-puzzle-results">
      <div className="macro-puzzle-results-card">
        <div className="macro-puzzle-results-trophy" aria-hidden>🏆</div>
        <h2 className="macro-puzzle-results-title">{resultsTitle}</h2>
        <p className="macro-puzzle-results-subtitle">{resultsSubtitle}</p>
        <div className="macro-puzzle-results-score">
          <span className="macro-puzzle-results-check" aria-hidden>✓</span>
          <span>{score} / {totalQuestions}</span>
        </div>
        <p className="macro-puzzle-results-perfect">
          {isPerfect ? 'Perfect result! 🎉' : ``}
        </p>
        <p className="macro-puzzle-results-message">{resultsMessage}</p>
        {isPerfect && (
          <div className="macro-puzzle-results-badges">
            <span className="macro-puzzle-badge">Perfect Score</span>
            <span className="macro-puzzle-badge">All Puzzles</span>
            <span className="macro-puzzle-badge">Macro Master</span>
          </div>
        )}
        <p className="macro-puzzle-results-encourage">{resultsEncourage}</p>
        <button type="button" className="macro-puzzle-results-btn" onClick={onTryAgain}>
          <span aria-hidden>✓</span>
          Try again
        </button>
      </div>
    </div>
  );
}

MacroPuzzleResults.propTypes = {
  score: PropTypes.number.isRequired,
  totalQuestions: PropTypes.number.isRequired,
  onTryAgain: PropTypes.func.isRequired,
};

export default MacroPuzzleResults;
