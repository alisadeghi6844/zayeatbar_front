import { PublicPricesDashboard } from '@/features/prices/components/public-prices-dashboard';
import { PublicPricesFaq } from '@/features/prices/components/public-prices-faq';
import { PublicPricesPageHeader } from '@/features/prices/components/public-prices-page-header';
import { PublicPricesPageSkeleton } from '@/features/prices/components/public-prices-page-skeleton';
import { resolveInitialCategoryId } from '@/features/prices/lib/category-tab-meta';
import {
  buildPublicPricesJsonLd,
  buildPublicPricesMetadata,
  resolvePublicPricesSeoContext,
} from '@/features/prices/lib/public-prices-seo';
import { fetchPublicPrices } from '@/lib/public-prices-fetch';
import { absoluteUrl, resolvePublicSiteBaseUrl } from '@/lib/seo/site-base-url';
import type { Metadata } from 'next';
import { Suspense } from 'react';

/** Must be a literal for Next.js segment config (see PUBLIC_PRICES_REVALIDATE_SECONDS). */
export const revalidate = 180;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parsePricesSearchParams(resolved: SearchParams) {
  const fromDate = first(resolved.from_date);
  const toDate = first(resolved.to_date);
  const priceType = first(resolved.price_type) as 'any' | 'wholesale' | 'retail' | undefined;
  const minPriceRaw = first(resolved.min_price);
  const maxPriceRaw = first(resolved.max_price);
  const priceFromRaw = first(resolved.price_from);
  const priceToRaw = first(resolved.price_to);
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const priceFrom = priceFromRaw ? Number(priceFromRaw) : undefined;
  const priceTo = priceToRaw ? Number(priceToRaw) : undefined;

  return {
    search: first(resolved.name),
    categoryId: first(resolved.category_id),
    fetchQuery: {
      from_date: fromDate,
      to_date: toDate,
      min_price: Number.isFinite(minPrice) ? minPrice : undefined,
      max_price: Number.isFinite(maxPrice) ? maxPrice : undefined,
      price_from: Number.isFinite(priceFrom) ? priceFrom : undefined,
      price_to: Number.isFinite(priceTo) ? priceTo : undefined,
      price_type: priceType,
    },
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const resolved = await searchParams;
  const { fetchQuery } = parsePricesSearchParams(resolved);
  const groups = await fetchPublicPrices(fetchQuery);
  const siteUrl = resolvePublicSiteBaseUrl();
  const seoContext = resolvePublicPricesSeoContext(resolved, groups);
  return buildPublicPricesMetadata(seoContext, siteUrl);
}

async function PublicPricesPageContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const resolved = await searchParams;
  const { search, categoryId, fetchQuery } = parsePricesSearchParams(resolved);

  const groups = await fetchPublicPrices(fetchQuery);
  const siteUrl = resolvePublicSiteBaseUrl();
  const seoContext = resolvePublicPricesSeoContext(resolved, groups);
  const pageUrl = absoluteUrl(siteUrl, seoContext.canonicalPath);
  const jsonLd = buildPublicPricesJsonLd(groups, pageUrl, siteUrl, seoContext);

  const activeCategoryId = resolveInitialCategoryId(groups, categoryId);
  const activeGroup = groups.find((g) => g.categoryId === activeCategoryId) ?? groups[0];

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicPricesPageHeader
        categoryName={seoContext.shouldIndex ? seoContext.categoryName : activeGroup?.categoryName}
      />
      <PublicPricesDashboard
        groups={groups}
        initialCategoryId={categoryId}
        initialSearch={search ?? ''}
      />
      <PublicPricesFaq />
    </>
  );
}

export default function PublicPricesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main
      id="public-prices-page"
      className="min-h-screen w-full bg-secondary/10 pb-20 font-body text-foreground"
      aria-labelledby="public-prices-page-heading"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-10 lg:px-8">
        <Suspense fallback={<PublicPricesPageSkeleton />}>
          <PublicPricesPageContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
