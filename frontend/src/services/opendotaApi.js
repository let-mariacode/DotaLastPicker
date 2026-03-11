/**
 * OpenDota API Service
 * Documentation: https://docs.opendota.com/
 */

const API_BASE_URL = 'https://api.opendota.com/api';

/**
 * Fetch heroes data from OpenDota API
 * @returns {Promise<Array>} Array of hero objects
 */
export const fetchHeroes = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/heroStats`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const heroes = await response.json();
    return heroes;
  } catch (error) {
    console.error('Error fetching heroes:', error);
    throw error;
  }
};

/**
 * Get hero by ID
 * @param {number} heroId - Hero ID
 * @returns {Promise<Object>} Hero object
 */
export const getHeroById = async (heroId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/heroes/${heroId}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const hero = await response.json();
    return hero;
  } catch (error) {
    console.error(`Error fetching hero ${heroId}:`, error);
    throw error;
  }
};

/**
 * Search heroes by name
 * @param {string} query - Search query
 * @param {Array} heroes - Array of all heroes
 * @returns {Array} Filtered heroes
 */
export const searchHeroes = (query, heroes) => {
  if (!query || !heroes || heroes.length === 0) {
    return [];
  }

  const normalizedQuery = query.toLowerCase().trim();
  
  return heroes
    .filter(hero => {
      const heroName = hero.localized_name?.toLowerCase() || '';
      return heroName.includes(normalizedQuery);
    })
    .slice(0, 10); // Limit to 10 results
};

/**
 * Get hero display name
 * @param {Object} hero - Hero object
 * @returns {string} Display name
 */
export const getHeroDisplayName = (hero) => {
  return hero.localized_name || hero.name || 'Unknown Hero';
};

/**
 * Get hero icon URL
 * Uses Cloudflare Steam CDN format: https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/{hero_name}.png
 * @param {string|Object} heroNameOrHero - Hero name (e.g., 'npc_dota_hero_pudge') or hero object
 * @returns {string} Icon URL
 */
export const getHeroIconUrl = (heroNameOrHero) => {
  if (!heroNameOrHero) return '';
  
  const heroName = typeof heroNameOrHero === 'object' 
    ? heroNameOrHero.name || '' 
    : heroNameOrHero;
  
  if (!heroName) return '';
  
  const cleanName = heroName.replace('npc_dota_hero_', '');
  return `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${cleanName}.png`;
};
