import { config } from '@/config';
import { ROUTES } from '@/constants';
import { ListingDetailJsonLd } from '@/features/listing-detail/components/listing-detail-json-ld';
import { ListingDetailWithOwnerHydration } from '@/features/listing-detail/components/listing-detail-with-owner-hydration';
import { RelatedListingsSection } from '@/features/listing-detail/components/related-listings-section';
import { buildListingDetailMetadata } from '@/features/listing-detail/lib/listing-detail-seo';
import { fetchPublicListingByIdCached } from '@/lib/public-listings-fetch';
import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';

// revalidate removed in favor of cacheLife inside data fetching functions or 'use cache' scope
// export const revalidate = PUBLIC_LISTING_DETAIL_REVALIDATE_SECONDS;

type PageProps = {
  params: Promise<{ id: string }>;
};

async function resolveSiteUrl(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'https';
  return host ? `${proto}://${host}` : '';
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await fetchPublicListingByIdCached(id);
  if (!listing) {
    return {
      title: `آگهی یافت نشد | ${config.app.name.fa}`,
      robots: { index: false, follow: true },
    };
  }
  const siteUrl = await resolveSiteUrl();
  return buildListingDetailMetadata(listing, siteUrl);
}

export default async function PublicListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const listing = await fetchPublicListingByIdCached(id);
  if (!listing) notFound();

  const siteUrl = await resolveSiteUrl();
  const path = ROUTES.LISTING_PUBLIC_DETAIL(listing.id);
  const pageUrl = siteUrl ? `${siteUrl}${path}` : path;

  return (
    <>
      <ListingDetailJsonLd listing={listing} pageUrl={pageUrl} siteUrl={siteUrl} />
      <ListingDetailWithOwnerHydration initialListing={listing} />
      <RelatedListingsSection listing={listing} />
    </>
  );
}
