import { useState, useEffect } from 'react';
import { fetchHeroes } from '../services/opendotaApi';

let heroesCache = null;
let heroesCachePromise = null;

/**
 * Custom hook to load and cache heroes data
 * Can optionally provide search functionality
 * @param {string} searchQuery - Optional search query for filtering
 * @returns {Object} Heroes data, search results, and loading state
 */
export const useHeroesData = (searchQuery = '') => {
  const [heroes, setHeroes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadHeroes = async () => {
      if (heroesCache) {
        if (isMounted) {
          setHeroes(heroesCache);
          setIsInitialized(true);
        }
        return;
      }

      if (heroesCachePromise) {
        setIsLoading(true);
        try {
          const data = await heroesCachePromise;
          if (isMounted) {
            setHeroes(data);
            setIsInitialized(true);
          }
        } catch (err) {
          if (isMounted) {
            setError(err.message || 'Failed to load heroes');
            setIsInitialized(true);
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      heroesCachePromise = fetchHeroes()
        .then((data) => {
          heroesCache = data;
          heroesCachePromise = null;
          return data;
        })
        .catch((err) => {
          heroesCachePromise = null;
          throw err;
        });

      try {
        const data = await heroesCachePromise;
        if (isMounted) {
          setHeroes(data);
          setIsInitialized(true);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load heroes');
          setIsInitialized(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadHeroes();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    heroes,
    isLoading,
    error,
    isInitialized
  };
};
