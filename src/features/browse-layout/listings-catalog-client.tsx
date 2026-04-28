'use client';

import {
  BrowseContainer,
  BrowseListingBody,
  BrowsePageShell,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import { catalogFilterHref } from '@/features/browse-layout/lib/catalog-filter-url';
import {
  CATALOG_LISTING_SORT_OPTIONS,
  type CatalogListingSort,
  type CatalogQuery,
  mergeCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import { ListingsAppliedFilterChips } from '@/features/browse-layout/listings-applied-filter-chips';
import { ListingsInfiniteScroll } from '@/features/browse-layout/listings-infinite-scroll';
import { MinimalSortSelect } from '@/shared/components/common/minimal-sort-select';
import type { Listing, PublicListingsMeta } from '@/types';
import { useRouter } from 'next/navigation';
import { type ReactNode, useMemo } from 'react';

export type ListingsCatalogClientProps = {
  listings: Listing[];
  meta: PublicListingsMeta;
  query: CatalogQuery;
  /** پنل فیلترها — معمولاً `BrowseCatalogFiltersAside` + سکشن‌های داینامیک */
  filters: ReactNode;
};

export function ListingsCatalogClient({
  listings,
  meta,
  query,
  filters,
}: ListingsCatalogClientProps) {
  const router = useRouter();
  const fetchQuery = useMemo(() => mergeCatalogQuery(query, {}), [query]);

  const sortSelectValue = useMemo(
    () =>
      CATALOG_LISTING_SORT_OPTIONS.find((o) => o.value === query.sort) ??
      CATALOG_LISTING_SORT_OPTIONS[0],
    [query.sort]
  );

  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <BrowseListingBody
          className="min-h-0 flex-1 gap-3 lg:gap-4"
          filters={filters}
          toolbar={
            <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
              <div className="flex min-w-0 max-w-full flex-1 flex-nowrap items-center justify-end gap-x-2 gap-y-2 ps-1 sm:ps-2 md:ps-2.5">
                <div className="min-w-0 max-w-full min-h-0 flex-[1_1_0%] basis-0 overflow-hidden">
                  <ListingsAppliedFilterChips query={query} />
                </div>
                <div className="inline-flex shrink-0 items-center">
                  <MinimalSortSelect<CatalogListingSort>
                    ariaLabel="مرتب‌سازی آگهی‌ها"
                    options={CATALOG_LISTING_SORT_OPTIONS}
                    value={sortSelectValue}
                    onChange={(next) => {
                      router.push(catalogFilterHref(query, { sort: next }));
                    }}
                  />
                </div>
              </div>
            </BrowseResultsToolbar>
          }
        >
          <ListingsInfiniteScroll
            initialListings={listings}
            initialMeta={meta}
            query={query}
            fetchQuery={fetchQuery}
          />
        </BrowseListingBody>
      </BrowseContainer>
    </BrowsePageShell>
  );
}
