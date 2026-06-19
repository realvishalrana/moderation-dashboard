import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api/reviewApi';
import type { IReview } from '../types/review';

export type ViewMode = 'all' | 'flagged';

export function useReviews(view: ViewMode, limit = 10) {
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prevView = useRef(view);

  const fetchPage = useCallback(async (targetPage: number, targetView: ViewMode) => {
    setLoading(true);
    setError(null);
    try {
      const res =
        targetView === 'flagged'
          ? await api.getFlaggedReviews(targetPage, limit)
          : await api.getReviews(targetPage, limit);
      setReviews(res.data);
      setTotal(res.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    if (prevView.current !== view) {
      prevView.current = view;
      setPage(1);
      void fetchPage(1, view);
    } else {
      void fetchPage(page, view);
    }
  }, [view, page, fetchPage]);

  const refetch = useCallback(() => {
    void fetchPage(page, view);
  }, [fetchPage, page, view]);

  return { reviews, total, page, setPage, loading, error, refetch };
}
