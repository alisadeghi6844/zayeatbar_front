import { config } from '@/config';
import { ROUTES } from '@/constants';
import { PriceDetailJsonLd } from '@/features/price-detail/components/price-detail-json-ld';
import { PriceDetailRelatedListingsSection } from '@/features/price-detail/components/price-detail-related-listings-section';
import { PriceDetailView } from '@/features/price-detail/components/price-detail-view';
import { buildPriceDetailMetadata } from '@/features/price-detail/lib/price-detail-seo';
import {
  PUBLIC_PRICES_REVALIDATE_SECONDS,
  fetchPublicPriceProductDetail,
} from '@/lib/public-prices-fetch';
import { absoluteUrl } from '@/lib/seo/site-base-url';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';

/** Must be a literal for Next.js segment config (see PUBLIC_PRICES_REVALIDATE_SECONDS). */
export const revalidate = 180;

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
  const detail = await fetchPublicPriceProductDetail(id);
  if (!detail) {
    return {
      title: `قیمت یافت نشد | ${config.app.name.fa}`,
      robots: { index: false, follow: true },
    };
  }

  const siteUrl = await resolveSiteUrl();
  return buildPriceDetailMetadata(detail, siteUrl);
}

export default async function PublicPriceDetailPage({ params }: PageProps) {
  const { id } = await params;

  const detail = await fetchPublicPriceProductDetail(id, {
    next: {
      revalidate: PUBLIC_PRICES_REVALIDATE_SECONDS,
      tags: ['public-prices-grouped', `public-price-detail:${id}`],
    },
  });

  if (!detail) notFound();

  const siteUrl = await resolveSiteUrl();
  const path = ROUTES.PRICE_DETAIL(detail.productId);
  const pageUrl = siteUrl ? absoluteUrl(siteUrl, path) : path;

  const relatedListingsSection = (
    <PriceDetailRelatedListingsSection categoryName={detail.categoryName} />
  );

  return (
    <>
      <PriceDetailJsonLd detail={detail} pageUrl={pageUrl} siteUrl={siteUrl} />
      <PriceDetailView detail={detail} relatedListingsSection={relatedListingsSection} />
    </>
  );
}
