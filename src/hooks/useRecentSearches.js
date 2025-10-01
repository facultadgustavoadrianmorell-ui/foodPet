import { useState, useEffect } from 'react';

export const useRecentSearches = () => {
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem('recentSearches');
    if (stored) {
      setRecentSearches(JSON.parse(stored));
    }
  }, []);

  const addSearch = (query) => {
    if (!query.trim()) return;
    
    const updated = [
      query,
      ...recentSearches.filter(search => 
        search.toLowerCase() !== query.toLowerCase()
      )
    ].slice(0, 10); // Máximo 10 búsquedas recientes
    
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  return { recentSearches, addSearch, clearRecentSearches };
};