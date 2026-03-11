import React from 'react';
import PropTypes from 'prop-types';
import './MacroPuzzleQuestion.css';

function MacroPuzzleQuestion({ question, selectedOption, onSelectOption, onSubmit }) {
  return (
    <section className="macro-puzzle-question">
      <div className="macro-puzzle-question-head">
        <span className="macro-puzzle-question-num">Puzzle {question.id}</span>
        <span className="macro-puzzle-difficulty">Medium</span>
      </div>
      <h2 className="macro-puzzle-question-title">{question.question}</h2>

      <div className="macro-puzzle-video-wrap">
        <iframe
          title="Scenario video"
          src={`https://www.youtube.com/embed/${question.video_id}`}
          className="macro-puzzle-video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        <p className="macro-puzzle-video-caption">5-second scenario video</p>
      </div>

      <div className="macro-puzzle-options">
        {question.options.map((opt) => (
          <button
            key={opt.letter}
            type="button"
            className={`macro-puzzle-option ${selectedOption === opt.letter ? 'selected' : ''}`}
            onClick={() => onSelectOption(opt.letter)}
          >
            {opt.letter}) {opt.text}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="macro-puzzle-submit"
        onClick={onSubmit}
        disabled={selectedOption == null}
      >
        Submit Answer
      </button>
    </section>
  );
}

MacroPuzzleQuestion.propTypes = {
  question: PropTypes.shape({
    id: PropTypes.number.isRequired,
    question: PropTypes.string.isRequired,
    video_id: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(
      PropTypes.shape({
        letter: PropTypes.string.isRequired,
        text: PropTypes.string.isRequired,
      })
    ).isRequired,
  }).isRequired,
  selectedOption: PropTypes.string,
  onSelectOption: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

export default MacroPuzzleQuestion;
