import { useState, useCallback } from 'react';
import { HERO_TYPES } from '../constants/heroTypes';

/**
 * Hook for managing selected heroes
 * Stores hero objects with id, name, and localized_name
 */
export const useHeroes = () => {
  const [enemyHeroes, setEnemyHeroes] = useState([]);
  const [allyHeroes, setAllyHeroes] = useState([]);

  const addHero = useCallback((hero, type) => {
    if (!hero || !hero.id) return false;

    const setter = type === HERO_TYPES.ENEMY ? setEnemyHeroes : setAllyHeroes;
    setter(prev => {
      if (prev.some(h => h.id === hero.id)) return prev;
      return [...prev, hero];
    });
    return true;
  }, []);

  const removeHero = useCallback((hero, type) => {
    const setter = type === HERO_TYPES.ENEMY ? setEnemyHeroes : setAllyHeroes;
    setter(prev => {
      const heroId = typeof hero === 'object' ? hero.id : hero;
      return prev.filter(h => h.id !== heroId);
    });
  }, []);

  return {
    enemyHeroes,
    allyHeroes,
    addHero,
    removeHero
  };
};
