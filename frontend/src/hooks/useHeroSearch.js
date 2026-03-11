import { useState, useEffect, useMemo } from 'react';
import { searchHeroes } from '../services/opendotaApi';
import { debounce } from '../utils/debounce';
import { useHeroesData } from './useHeroesData';

/**
 * Custom hook for hero search with autocomplete
 * @param {string} searchQuery - Search query string
 * @returns {Object} Search state and results
 */
export const useHeroSearch = (searchQuery) => {
  const { heroes, isLoading, error, isInitialized } = useHeroesData();
  const [searchResults, setSearchResults] = useState([]);

  const performSearch = useMemo(
    () =>
      debounce((query, heroesList) => {
        if (!query || query.trim().length === 0) {
          setSearchResults([]);
          return;
        }
        const results = searchHeroes(query, heroesList);
        setSearchResults(results);
      }, 300),
    []
  );

  useEffect(() => {
    if (!isInitialized || !heroes.length) return;
    performSearch(searchQuery, heroes);
  }, [searchQuery, heroes, isInitialized, performSearch]);

  return {
    heroes,
    searchResults,
    isLoading,
    error,
    isInitialized
  };
};
