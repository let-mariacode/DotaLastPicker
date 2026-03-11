import React, { useState, useEffect, useCallback } from 'react';
import { getMacroQuestions } from '../services/macroPuzzleApi';
import MacroPuzzleResults from '../components/MacroPuzzleResults';
import MacroPuzzleProgress from '../components/MacroPuzzleProgress';
import MacroPuzzleQuestion from '../components/MacroPuzzleQuestion';
import './MacroPuzzle.css';

const TOTAL_QUESTIONS = 5;

function MacroPuzzle() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    getMacroQuestions()
      .then((data) => setQuestions(data.questions || []))
      .catch((err) => setError(err.message || 'Failed to load questions'))
      .finally(() => setLoading(false));
  }, []);

  const currentQuestion = questions[currentIndex];
  const completedCount = answers.length;
  const isLastQuestion = currentIndex >= TOTAL_QUESTIONS - 1;

  const handleSubmit = useCallback(() => {
    if (!currentQuestion || selectedOption == null) return;
    const correct = selectedOption === currentQuestion.correct_answer;
    setAnswers((prev) => [...prev, { questionId: currentQuestion.id, answer: selectedOption }]);
    if (correct) setScore((s) => s + 1);
    setSelectedOption(null);
    if (isLastQuestion) {
      setCompleted(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }, [currentQuestion, selectedOption, isLastQuestion]);

  const handleTryAgain = useCallback(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setScore(0);
    setCompleted(false);
  }, []);

  if (loading) {
    return (
      <div className="macro-puzzle">
        <p className="macro-puzzle-loading">Loading puzzles…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="macro-puzzle">
        <p className="macro-puzzle-error" role="alert">{error}</p>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="macro-puzzle">
        <MacroPuzzleResults
          score={score}
          totalQuestions={TOTAL_QUESTIONS}
          onTryAgain={handleTryAgain}
        />
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="macro-puzzle">
        <p className="macro-puzzle-error">No questions available.</p>
      </div>
    );
  }

  return (
    <div className="macro-puzzle">
      <header className="macro-puzzle-header">
        <h1 className="macro-puzzle-title">Macro Puzzle</h1>
        <p className="macro-puzzle-subtitle">
          Develop your macro game understanding by solving strategic scenarios
        </p>
      </header>

      <MacroPuzzleProgress
        completedCount={completedCount}
        totalQuestions={TOTAL_QUESTIONS}
        score={score}
      />

      <MacroPuzzleQuestion
        question={currentQuestion}
        selectedOption={selectedOption}
        onSelectOption={setSelectedOption}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default MacroPuzzle;
