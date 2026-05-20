'use client';

import { QUERY_KEYS } from '@/constants';
import { BrowseListingSkeletonCard, BrowseResultsGrid } from '@/features/browse-layout';
import {
  type MarketUsersCatalogQuery,
  marketUsersCatalogQueryStableKey,
  marketUsersCatalogQueryToApiParams,
  mergeMarketUsersCatalogQuery,
} from '@/features/market-users-catalog/lib/market-users-catalog-query';
import { MarketUserCard } from '@/features/market-users-catalog/market-user-card';
import type {
  MarketUserSide,
  PublicMarketUser,
  PublicMarketUsersMeta,
} from '@/lib/public-market-users-fetch';
import { UserCatalogService } from '@/services';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { type RefObject, useEffect, useMemo, useRef } from 'react';

type Props = {
  side: MarketUserSide;
  initialUsers: PublicMarketUser[];
  initialMeta: PublicMarketUsersMeta;
  query: MarketUsersCatalogQuery;
  fetchQuery: MarketUsersCatalogQuery;
  intersectionRootRef?: RefObject<HTMLDivElement>;
};

function flattenPages(pages: Array<{ users: PublicMarketUser[] }> | undefined): PublicMarketUser[] {
  if (!pages?.length) return [];
  const seen = new Set<string>();
  const out: PublicMarketUser[] = [];

  for (const page of pages) {
    for (const user of page.users) {
      if (seen.has(user.id)) continue;
      seen.add(user.id);
      out.push(user);
    }
  }

  return out;
}

export function MarketUsersInfiniteScroll({
  side,
  initialUsers,
  initialMeta,
  query,
  fetchQuery,
  intersectionRootRef,
}: Props) {
  const stableFetchKey = useMemo(() => marketUsersCatalogQueryStableKey(fetchQuery), [fetchQuery]);
  const syncWithSsr = useMemo(
    () => marketUsersCatalogQueryStableKey(query) === marketUsersCatalogQueryStableKey(fetchQuery),
    [query, fetchQuery]
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  const infinite = useInfiniteQuery({
    queryKey: [QUERY_KEYS.PUBLIC_LISTINGS_CATALOG, 'market-users', side, stableFetchKey],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 1;
      const params = marketUsersCatalogQueryToApiParams(
        mergeMarketUsersCatalogQuery(fetchQuery, { page })
      );
      return side === 'buyers'
        ? UserCatalogService.getBuyersPage(params)
        : UserCatalogService.getSellersPage(params);
    },
    getNextPageParam: (lastPage) => (lastPage.meta.hasNext ? lastPage.meta.page + 1 : undefined),
    ...(syncWithSsr
      ? {
          initialData: {
            pages: [{ users: initialUsers, meta: initialMeta }],
            pageParams: [1],
          },
        }
      : {}),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const users = useMemo(() => {
    const flattened = flattenPages(infinite.data?.pages);
    if (flattened.length > 0) return flattened;
    if (syncWithSsr) return initialUsers;
    return [];
  }, [infinite.data?.pages, syncWithSsr, initialUsers]);
  const fetchNext = infinite.fetchNextPage;
  const hasNext = infinite.hasNextPage;
  const fetchingNext = infinite.isFetchingNextPage;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const root = intersectionRootRef?.current ?? null;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit && hasNext && !fetchingNext) {
          void fetchNext();
        }
      },
      { root, rootMargin: '280px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNext, hasNext, fetchingNext, intersectionRootRef]);

  return (
    <>
      <BrowseResultsGrid className="[@media(min-width:1201px)]:grid-cols-3">
        {users.length === 0 && !fetchingNext ? (
          <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-12 text-center text-sm text-muted-foreground">
            کاربری با این فیلترها پیدا نشد.
          </div>
        ) : (
          users.map((user) => <MarketUserCard key={user.id} user={user} side={side} />)
        )}
        {fetchingNext
          ? ['sk-a', 'sk-b', 'sk-c', 'sk-d', 'sk-e', 'sk-f'].map((key) => (
              <BrowseListingSkeletonCard key={key} />
            ))
          : null}
      </BrowseResultsGrid>
      <div
        ref={sentinelRef}
        className="pointer-events-none mx-auto h-6 w-full max-w-[1248px] shrink-0"
        aria-hidden
      />
    </>
  );
}
