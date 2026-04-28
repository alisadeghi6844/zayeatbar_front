'use client';

import { ListingService } from '@/services';
import { useCallback, useEffect, useState } from 'react';

export function useSearchSuggestions(debouncedQuery: string) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (!q || q.trim().length < 1) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const results = await ListingService.getSuggestions(q, 8);
      setSuggestions(results);
    } catch {
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuggestions(debouncedQuery);
  }, [debouncedQuery, fetchSuggestions]);

  return { suggestions, isLoading };
}
