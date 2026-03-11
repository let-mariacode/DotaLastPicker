/**
 * API client for Macro Puzzle questions.
 */
import { API_BASE_URL } from '../constants/api';

/**
 * Fetch macro puzzle questions from backend.
 * @returns {Promise<{ questions: Array<{ id: number, question: string, options: Array<{ letter: string, text: string }>, correct_answer: string }> }>}
 */
export const getMacroQuestions = async () => {
  const response = await fetch(`${API_BASE_URL}/api/macro-puzzle/questions`);
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};
