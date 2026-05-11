'use client';

import { QUERY_KEYS, ROUTES } from '@/constants';
import {
  BrowseListingCard,
  BrowseListingSkeletonCard,
  BrowseResultsGrid,
} from '@/features/browse-layout';
import {
  type CatalogQuery,
  catalogQueryStableKey,
  catalogQueryToApiParams,
  mergeCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import {
  formatListingPriceParts,
  formatListingRelativeTime,
  listingLocationLine,
  listingPrimaryImageUrl,
  listingSubtitle,
  listingTypeToCard,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import { ListingService } from '@/services';
import type { Listing, PublicListingsMeta } from '@/types';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { type RefObject, useEffect, useMemo, useRef } from 'react';

const SKELETON_KEYS = ['sk-a', 'sk-b', 'sk-c', 'sk-d', 'sk-e', 'sk-f'] as const;

export type ListingsInfiniteScrollProps = {
  initialListings: Listing[];
  initialMeta: PublicListingsMeta;
  /** کوئری هم‌تراز با URL (SSR) — برای `initialData` وقتی با `fetchQuery` یکی است */
  query: CatalogQuery;
  /** کوئری ارسالی به `GET .../listings` — معمولاً دیبانس‌شده تا درخواست‌های پشت‌سرهم کم شود */
  fetchQuery: CatalogQuery;
  /**
   * ریشهٔ اسکرول برای IntersectionObserver (مثلاً همان div با overflow-y-auto).
   * وقتی `document` اسکرول نمی‌شود و اسکرول داخل یک ظرف است، باید تنظیم شود.
   */
  intersectionRootRef?: RefObject<HTMLDivElement>;
};

function flattenPages(pages: Array<{ listings: Listing[] }> | undefined): Listing[] {
  if (!pages?.length) return [];
  const seen = new Set<string>();
  const out: Listing[] = [];
  for (const page of pages) {
    for (const item of page.listings) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}

function splitCategoryAndVolume(subtitle: string | undefined): {
  categoryLine?: string;
} {
  const raw = (subtitle ?? '').trim();
  if (!raw) return { categoryLine: undefined };
  const [categoryPart, volumePart] = raw.split(' · ').map((s) => s.trim());
  if (categoryPart && volumePart) {
    return { categoryLine: categoryPart };
  }
  return { categoryLine: raw };
}

export function ListingsInfiniteScroll({
  initialListings,
  initialMeta,
  query,
  fetchQuery,
  intersectionRootRef,
}: ListingsInfiniteScrollProps) {
  const stableFetchKey = useMemo(() => catalogQueryStableKey(fetchQuery), [fetchQuery]);
  const syncWithSsr = useMemo(
    () => catalogQueryStableKey(query) === catalogQueryStableKey(fetchQuery),
    [query, fetchQuery]
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  const infinite = useInfiniteQuery({
    queryKey: [QUERY_KEYS.PUBLIC_LISTINGS_CATALOG, stableFetchKey],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 1;
      const params = catalogQueryToApiParams(mergeCatalogQuery(fetchQuery, { page }));
      return ListingService.getPublicListingsPage(params);
    },
    getNextPageParam: (lastPage) => (lastPage.meta.hasNext ? lastPage.meta.page + 1 : undefined),
    ...(syncWithSsr
      ? {
          initialData: {
            pages: [{ listings: initialListings, meta: initialMeta }],
            pageParams: [1],
          },
        }
      : {}),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const items = useMemo(() => flattenPages(infinite.data?.pages), [infinite.data?.pages]);

  const fetchNext = infinite.fetchNextPage;
  const hasNext = infinite.hasNextPage;
  const fetchingNext = infinite.isFetchingNextPage;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const root = intersectionRootRef?.current ?? null;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        if (hit && hasNext && !fetchingNext) {
          void fetchNext();
        }
      },
      { root, rootMargin: '280px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNext, fetchingNext, hasNext, intersectionRootRef]);

  return (
    <>
      <BrowseResultsGrid columns={{ lg: 3 }}>
        {items.length === 0 && !fetchingNext ? (
          <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-12 text-center text-sm text-muted-foreground">
            آگهی‌ای با این فیلترها یافت نشد. فیلترها را کم کنید یا عبارت جستجو را عوض کنید.
          </div>
        ) : (
          items.map((listing) => {
            const img = listingPrimaryImageUrl(listing);
            const { badgeLabel, listingKind } = listingTypeToCard(listing.type);
            const { main, unitSuffix } = formatListingPriceParts(listing);
            const { categoryLine } = splitCategoryAndVolume(listingSubtitle(listing));
            return (
              <BrowseListingCard
                key={listing.id}
                href={ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}
                imageSrc={img}
                imageAlt={listing.title}
                badgeLabel={badgeLabel}
                listingKind={listingKind}
                locationLine={listingLocationLine(listing)}
                timeLine={formatListingRelativeTime(listing.createdAt)}
                title={listing.title}
                subtitle={categoryLine}
                priceLine={main}
                priceUnitSuffix={unitSuffix}
                footerHighlight={listing.isFeatured ? 'ویژه' : undefined}
                mediaCount={(() => {
                  const n = listing.media?.filter((m) => m.mediaType === 'IMAGE').length ?? 0;
                  return n > 1 ? n : undefined;
                })()}
              />
            );
          })
        )}
        {fetchingNext ? SKELETON_KEYS.map((key) => <BrowseListingSkeletonCard key={key} />) : null}
      </BrowseResultsGrid>
      <div
        ref={sentinelRef}
        className="pointer-events-none mx-auto h-6 w-full max-w-[1248px] shrink-0"
        aria-hidden
      />
    </>
  );
}
