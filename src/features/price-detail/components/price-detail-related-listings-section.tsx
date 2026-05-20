import { config } from '@/config';
import {
  type CatalogQuery,
  catalogQueryToApiParams,
} from '@/features/browse-layout/lib/catalog-query';
import { ListingsSectionClient } from '@/features/home/components/landing/listings-section-client';
import { fetchPublicListings } from '@/lib/public-listings-fetch';
import { PUBLIC_PRICES_REVALIDATE_SECONDS } from '@/lib/public-prices-fetch';

const RELATED_LISTINGS_LIMIT = 10;

/** همان پارامترهای `GET /listings` که صفحه آگهی‌ها برای جستجوی متنی (`?search=`) می‌فرستد */
function buildRelatedListingsApiQuery(type: 'SELL' | 'BUY', search: string): CatalogQuery {
  return {
    sort: 'NEWEST',
    page: 1,
    limit: RELATED_LISTINGS_LIMIT,
    type,
    search: search.trim(),
  };
}

function relatedListingsRequestUrl(apiParams: URLSearchParams): string {
  const base = config.api.baseUrl.replace(/\/$/, '');
  return `${base}/listings?${apiParams.toString()}`;
}

type PriceDetailRelatedListingsSectionProps = {
  categoryName: string;
};

export async function PriceDetailRelatedListingsSection({
  categoryName,
}: PriceDetailRelatedListingsSectionProps) {
  const search = categoryName.trim();
  if (!search) return null;

  const sellParams = catalogQueryToApiParams(buildRelatedListingsApiQuery('SELL', search));
  const buyParams = catalogQueryToApiParams(buildRelatedListingsApiQuery('BUY', search));

  const [sell, buy] = await Promise.all([
    fetchPublicListings(sellParams, {
      next: { revalidate: PUBLIC_PRICES_REVALIDATE_SECONDS },
    }),
    fetchPublicListings(buyParams, {
      next: { revalidate: PUBLIC_PRICES_REVALIDATE_SECONDS },
    }),
  ]);

  if (process.env.NODE_ENV !== 'production') {
    console.log('[price-detail:related-listings]', {
      search,
      sellUrl: relatedListingsRequestUrl(sellParams),
      buyUrl: relatedListingsRequestUrl(buyParams),
      sellCount: sell.listings.length,
      buyCount: buy.listings.length,
      sellTotal: sell.meta.total,
      buyTotal: buy.meta.total,
    });
  }

  if (!sell.listings.length && !buy.listings.length) return null;

  const sectionTitle = `آگهی‌های مرتبط — ${search}`;

  return (
    <ListingsSectionClient
      sellListings={sell.listings}
      buyListings={buy.listings}
      listingsSearch={search}
      categoryName={search}
      sectionTitle={sectionTitle}
      className="mt-12 rounded-3xl border border-border bg-card py-8 md:py-10 md:max-[998px]:py-8"
      containerClassName="max-w-none"
    />
  );
}
