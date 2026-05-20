import { config } from '@/config';
import { ROUTES } from '@/constants';
import {
  formatListingPriceParts,
  listingLocationLine,
  listingPrimaryImageUrl,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import type { Listing } from '@/types';
import type { Metadata } from 'next';
import { getListingCategoryBreadcrumbLabel } from './listing-category-breadcrumb';
import { listingSortedGalleryItems } from './listing-detail-mappers';

function listingTypeLabelFa(type: Listing['type']): string {
  return type === 'BUY' ? 'درخواست خرید' : 'آگهی فروش';
}

function buildListingKeywords(listing: Listing): string {
  const categoryLabel = getListingCategoryBreadcrumbLabel(listing) || listing.category?.name;
  const parts = [
    listing.title,
    categoryLabel,
    listingLocationLine(listing),
    listingTypeLabelFa(listing.type),
    config.app.name.fa,
  ];
  return parts.filter(Boolean).join('، ');
}

function absoluteUrl(siteUrl: string, path: string): string {
  const origin = siteUrl.replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${p}`;
}

/**
 * متادیتای کامل SEO برای صفحهٔ تک‌آگهی (canonical و OG با URL مطلق).
 */
export function buildListingDetailMetadata(listing: Listing, siteUrl: string): Metadata {
  const path = ROUTES.LISTING_PUBLIC_DETAIL(listing.id);
  const canonical = siteUrl ? absoluteUrl(siteUrl, path) : path;
  const { main: priceMain, unitSuffix: priceUnitSuffix } = formatListingPriceParts(listing);
  const priceSnippet = priceUnitSuffix ? `${priceMain} ${priceUnitSuffix}` : priceMain;
  const loc = listingLocationLine(listing);
  const baseDesc =
    listing.description?.trim().slice(0, 155) ||
    `${listing.title} — ${loc} — ${priceSnippet} — ${listingTypeLabelFa(listing.type)} در ${config.app.name.fa}.`;
  const description = baseDesc.length > 160 ? `${baseDesc.slice(0, 157)}…` : baseDesc;
  const title = `${listing.title} | ${config.app.name.fa}`;
  const ogImage = listingPrimaryImageUrl(listing);
  const images = ogImage
    ? [{ url: ogImage, alt: listing.title, width: 1200, height: 630 }]
    : undefined;

  const categoryLabel = getListingCategoryBreadcrumbLabel(listing) || listing.category?.name;

  return {
    title,
    description,
    keywords: buildListingKeywords(listing),
    authors: [{ name: config.app.name.fa }],
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: { canonical },
    openGraph: {
      type: 'article',
      locale: 'fa_IR',
      siteName: config.app.name.fa,
      url: canonical,
      title: listing.title,
      description,
      publishedTime: listing.publishedAt ?? listing.createdAt,
      modifiedTime: listing.updatedAt,
      section: categoryLabel ?? undefined,
      images,
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title: listing.title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    category: categoryLabel,
  };
}

function listingOfferSchema(
  listing: Listing,
  offerPageUrl: string
): Record<string, unknown> | null {
  if (listing.priceType !== 'FIXED') return null;
  const n = listing.priceAmount != null ? Number(listing.priceAmount) : Number.NaN;
  if (!Number.isFinite(n)) return null;
  return {
    '@type': 'Offer',
    priceCurrency: listing.currency || 'IRR',
    price: n,
    availability: 'https://schema.org/OnlineOnly',
    url: offerPageUrl,
  };
}

/**
 * JSON-LD برای Rich Results (WebPage + Product).
 */
export function buildListingDetailJsonLd(
  listing: Listing,
  pageUrl: string,
  siteUrl: string
): Record<string, unknown> {
  const gallery = listingSortedGalleryItems(listing);
  const primaryImage = listingPrimaryImageUrl(listing);
  const imageList =
    gallery.length > 0
      ? Array.from(new Set([primaryImage, ...gallery.map((g) => g.url)]))
      : [primaryImage];

  const product: Record<string, unknown> = {
    '@type': 'Product',
    name: listing.title,
    description: listing.description?.trim() || listing.title,
    sku: listing.id,
    image: imageList,
    url: pageUrl,
  };
  const offer = listingOfferSchema(listing, pageUrl);
  if (offer) {
    product.offers = offer;
  }

  const doc: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: listing.title,
    description:
      listing.description?.trim() || `${listing.title} — ${listingLocationLine(listing)}`,
    url: pageUrl,
    inLanguage: 'fa-IR',
    mainEntity: product,
  };

  if (siteUrl.startsWith('http')) {
    const origin = siteUrl.replace(/\/$/, '');
    doc.isPartOf = {
      '@type': 'WebSite',
      name: config.app.name.fa,
      url: `${origin}${ROUTES.HOME}`,
    };
  }

  return doc;
}
