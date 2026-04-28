import { ROUTES } from '@/constants';
import {
  buildCatalogItemListJsonLd,
  buildCatalogMetadata,
} from '@/features/browse-layout/lib/catalog-metadata';
import {
  catalogPathWithCanonicalQuery,
  catalogQueryToApiParams,
  normalizeCatalogQueryForInfiniteScroll,
  parseCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import { fetchPublicListings } from '@/lib/public-listings-fetch';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { ListingsCatalogRoot } from './listings-catalog-root';

// dynamic removed in favor of await connection() inside the page
// export const dynamic = 'force-dynamic';

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const raw = await searchParams;
  const query = normalizeCatalogQueryForInfiniteScroll(parseCatalogQuery(raw));
  return buildCatalogMetadata(query);
}

export default async function ListingsPage({ searchParams }: PageProps) {
  await connection();
  const raw = await searchParams;
  const query = normalizeCatalogQueryForInfiniteScroll(parseCatalogQuery(raw));
  const apiParams = catalogQueryToApiParams(query);
  const { listings, meta } = await fetchPublicListings(apiParams);

  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'https';
  const baseUrl = host ? `${proto}://${host}` : '';
  const canonicalPath = catalogPathWithCanonicalQuery(ROUTES.LISTINGS, query);
  const jsonLd = baseUrl ? buildCatalogItemListJsonLd(listings, baseUrl, canonicalPath) : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          suppressHydrationWarning
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ListingsCatalogRoot listings={listings} meta={meta} query={query} />
    </>
  );
}
