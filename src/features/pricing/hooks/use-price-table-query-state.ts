'use client';

import type { PriceStatus, PriceTableQuery } from '@/features/pricing/types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

function parseNumber(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseStatus(value: string | null): PriceStatus | 'ALL' {
  if (value === 'ACTIVE' || value === 'INACTIVE' || value === 'ARCHIVED') return value;
  return 'ALL';
}

export function usePriceTableQueryState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const debouncedSearch = useDebouncedValue(searchInput, 400);

  const query = useMemo<PriceTableQuery>(() => {
    const minPriceRaw = searchParams.get('minPrice');
    const maxPriceRaw = searchParams.get('maxPrice');
    const sortBy = searchParams.get('sortBy');
    const sortOrder = searchParams.get('sortOrder');

    return {
      page: parseNumber(searchParams.get('page'), 1),
      pageSize: parseNumber(searchParams.get('pageSize'), 10),
      search: debouncedSearch.trim() || undefined,
      sortBy:
        sortBy === 'name' || sortBy === 'category' || sortBy === 'price' || sortBy === 'updatedAt'
          ? sortBy
          : undefined,
      sortOrder: sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : undefined,
      status: parseStatus(searchParams.get('status')),
      category: searchParams.get('category') ?? undefined,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    };
  }, [debouncedSearch, searchParams]);

  const setQueryParam = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) params.delete(key);
    else params.set(key, value);
    if (key !== 'page') params.set('page', '1');
    const url = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    router.replace(url, { scroll: false });
  };

  const setPage = (page: number) => setQueryParam('page', String(page));
  const setPageSize = (pageSize: number) => setQueryParam('pageSize', String(pageSize));
  const setStatus = (status: PriceStatus | 'ALL') =>
    setQueryParam('status', status === 'ALL' ? '' : status);
  const setCategory = (category: string) => setQueryParam('category', category.trim());
  const setSort = (sortBy: 'name' | 'category' | 'price' | 'updatedAt') => {
    const params = new URLSearchParams(searchParams.toString());
    const currentSortBy = params.get('sortBy');
    const currentOrder = params.get('sortOrder');
    const nextOrder = currentSortBy === sortBy ? (currentOrder === 'asc' ? 'desc' : 'asc') : 'desc';
    params.set('sortBy', sortBy);
    params.set('sortOrder', nextOrder);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return {
    query,
    searchInput,
    setSearchInput,
    setPage,
    setPageSize,
    setStatus,
    setCategory,
    setSort,
    setQueryParam,
  };
}
