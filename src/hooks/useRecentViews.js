import { useState, useEffect } from 'react';

export const useRecentViews = () => {
  const [recentViews, setRecentViews] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem('recentProductViews');
    if (stored) {
      setRecentViews(JSON.parse(stored));
    }
  }, []);

  const addToRecent = (product) => {
    const updated = [
      product,
      ...recentViews.filter(p => p.id !== product.id)
    ].slice(0, 12); // Aumentado a 12 productos
    
    setRecentViews(updated);
    localStorage.setItem('recentProductViews', JSON.stringify(updated));
  };

  const clearRecentViews = () => {
    setRecentViews([]);
    localStorage.removeItem('recentProductViews');
  };

  const removeFromRecent = (productId) => {
    const updated = recentViews.filter(p => p.id !== productId);
    setRecentViews(updated);
    localStorage.setItem('recentProductViews', JSON.stringify(updated));
  };

  return { 
    recentViews, 
    addToRecent, 
    clearRecentViews, 
    removeFromRecent 
  };
};