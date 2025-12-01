/**
 * useInfiniteScroll Hook
 * Infinite scroll implementation
 */

import { useState, useEffect, useCallback, useRef } from 'react';

export const useInfiniteScroll = (fetchFunction, options = {}) => {
  const {
    initialPage = 1,
    pageSize = 20,
    threshold = 100
  } = options;

  const [data, setData] = useState([]);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  
  const observerRef = useRef();
  const loadingRef = useRef(false);

  // Fetch data
  const fetchData = useCallback(async (pageNum) => {
    if (loadingRef.current || !hasMore) return;

    try {
      loadingRef.current = true;
      setLoading(true);
      setError(null);

      const result = await fetchFunction({ page: pageNum, limit: pageSize });
      
      setData(prev => {
        if (pageNum === initialPage) {
          return result.data || result;
        }
        return [...prev, ...(result.data || result)];
      });

      setHasMore(result.hasMore !== undefined ? result.hasMore : true);
      
    } catch (err) {
      setError(err);
      console.error('Infinite scroll fetch error:', err);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [fetchFunction, pageSize, hasMore, initialPage]);

  // Load more
  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  }, [loading, hasMore]);

  // Reset
  const reset = useCallback(() => {
    setData([]);
    setPage(initialPage);
    setHasMore(true);
    setError(null);
  }, [initialPage]);

  // Intersection observer callback
  const handleObserver = useCallback((entries) => {
    const target = entries[0];
    if (target.isIntersecting && !loading && hasMore) {
      loadMore();
    }
  }, [loading, hasMore, loadMore]);

  // Set up intersection observer
  useEffect(() => {
    const option = {
      root: null,
      rootMargin: `${threshold}px`,
      threshold: 0
    };

    const observer = new IntersectionObserver(handleObserver, option);
    observerRef.current = observer;

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [handleObserver, threshold]);

  // Fetch on page change
  useEffect(() => {
    fetchData(page);
  }, [page, fetchData]);

  return {
    data,
    loading,
    error,
    hasMore,
    loadMore,
    reset,
    observerRef
  };
};

export default useInfiniteScroll;
