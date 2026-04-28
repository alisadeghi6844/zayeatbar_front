'use client';

import type { CatalogQuery } from '@/features/browse-layout/lib/catalog-query';
import { ListingsCatalogClient } from '@/features/browse-layout/listings-catalog-client';
import { ListingsCatalogFilters } from '@/features/browse-layout/listings-catalog-filters';
import type { Listing, PublicListingsMeta } from '@/types';

export type ListingsCatalogRootProps = {
  listings: Listing[];
  meta: PublicListingsMeta;
  query: CatalogQuery;
};

/** مرز کلاینت صفحهٔ آگهی‌ها: فیلترهای پیش‌فرض را به لیوت تزریق می‌کند. */
export function ListingsCatalogRoot({ listings, meta, query }: ListingsCatalogRootProps) {
  return (
    <ListingsCatalogClient
      listings={listings}
      meta={meta}
      query={query}
      filters={<ListingsCatalogFilters query={query} />}
    />
  );
}
