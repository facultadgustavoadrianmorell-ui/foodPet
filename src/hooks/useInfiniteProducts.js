// src/hooks/useInfiniteProducts.js
import { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/productService';

export const useInfiniteProducts = (filters = {}, pageSize = 12) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState(null);
  const [error, setError] = useState(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError(null);

    try {
      const result = await productService.getProductsPaginated(
        pageSize, 
        lastDoc, 
        filters
      );

      if (result.products.length > 0) {
        setProducts(prev => [...prev, ...result.products]);
        setLastDoc(result.lastDoc);
        setHasMore(result.hasMore);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error loading more products:', err);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, lastDoc, filters, pageSize]);

  const reset = useCallback(() => {
    setProducts([]);
    setLastDoc(null);
    setHasMore(true);
    setError(null);
  }, []);

  // Reset cuando cambien los filtros
  useEffect(() => {
    reset();
    loadMore();
  }, [filters.category, filters.inStock]);

  return {
    products,
    loading,
    hasMore,
    error,
    loadMore,
    reset
  };
};