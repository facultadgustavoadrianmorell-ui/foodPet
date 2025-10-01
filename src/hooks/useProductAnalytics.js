import { useState, useEffect, useCallback } from 'react';

export const useProductAnalytics = () => {
  const [productViews, setProductViews] = useState({});
  const [productClicks, setProductClicks] = useState({});

  // Cargar datos existentes
  useEffect(() => {
    const storedViews = localStorage.getItem('productViews');
    const storedClicks = localStorage.getItem('productClicks');
    
    if (storedViews) {
      setProductViews(JSON.parse(storedViews));
    }
    if (storedClicks) {
      setProductClicks(JSON.parse(storedClicks));
    }
  }, []);

  // Guardar datos cuando cambien
  useEffect(() => {
    localStorage.setItem('productViews', JSON.stringify(productViews));
  }, [productViews]);

  useEffect(() => {
    localStorage.setItem('productClicks', JSON.stringify(productClicks));
  }, [productClicks]);

  const trackProductView = useCallback((productId) => {
    setProductViews(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1
    }));
  }, []);

  const trackProductClick = useCallback((productId, action = 'click') => {
    setProductClicks(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [action]: (prev[productId]?.[action] || 0) + 1,
        lastClick: new Date().toISOString()
      }
    }));
  }, []);

  const getProductViewCount = useCallback((productId) => {
    return productViews[productId] || 0;
  }, [productViews]);

  const getProductClickCount = useCallback((productId, action = 'click') => {
    return productClicks[productId]?.[action] || 0;
  }, [productClicks]);

  const getPopularProducts = useCallback((limit = 10) => {
    return Object.entries(productViews)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([productId, views]) => ({
        productId,
        views,
        clicks: productClicks[productId] || {}
      }));
  }, [productViews, productClicks]);

  return {
    trackProductView,
    trackProductClick,
    getProductViewCount,
    getProductClickCount,
    getPopularProducts
  };
};