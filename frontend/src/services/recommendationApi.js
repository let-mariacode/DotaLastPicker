import { API_BASE_URL } from '../constants/api';

/**
 * Get hero recommendations from backend
 * @param {Object} params - Recommendation parameters
 * @param {Array<number>} params.enemyHeroIds - Enemy hero IDs
 * @param {Array<number>} params.allyHeroIds - Ally hero IDs
 * @param {number} params.position - Position ID (1-5)
 * @param {number} params.limit - Number of recommendations (default: 5)
 * @returns {Promise<Object>} Response with recommendations
 */
export const getHeroRecommendations = async ({
  enemyHeroIds = [],
  allyHeroIds = [],
  position,
  limit = 5
}) => {
  if (!position) {
    throw new Error('Position is required');
  }

  const response = await fetch(`${API_BASE_URL}/api/recommendations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      enemy_hero_ids: enemyHeroIds,
      ally_hero_ids: allyHeroIds,
      position,
      limit
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};
