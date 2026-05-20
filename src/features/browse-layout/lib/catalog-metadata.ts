import { config } from '@/config';
import { ROUTES } from '@/constants';
import type { Listing } from '@/types';
import type { Metadata } from 'next';
import { type CatalogQuery, catalogPathWithQuery } from './catalog-query';

export function buildCatalogMetadata(query: CatalogQuery): Metadata {
  const parts: string[] = [];
  const categoryHeadline = query.categoryName?.trim();
  if (categoryHeadline) parts.push(categoryHeadline);
  if (query.title) parts.push(`«${query.title}»`);
  if (query.type === 'BUY') parts.push('درخواست خرید');
  if (query.type === 'SELL') parts.push('فروش');
  const cityHeadline = query.cityName?.trim() || query.city;
  const provinceHeadline = query.provinceName?.trim() || query.province;
  if (cityHeadline) parts.push(cityHeadline);
  else if (provinceHeadline) parts.push(provinceHeadline);
  if (query.priceType === 'FIXED') parts.push('قیمت‌دار');
  if (query.priceType === 'NEGOTIABLE') parts.push('توافقی');
  if (query.priceType === 'BARTER') parts.push('معاوضه');
  if (query.isFeatured === true) parts.push('ویژه');

  const head = parts.length ? `${parts.join(' · ')} — ` : '';
  const title = `${head}آگهی‌ها | ${config.app.name.fa}`;
  const description =
    parts.length > 0
      ? `مشاهده آگهی‌های صنعتی (${parts.join('، ')}) در ${config.app.name.fa}.`
      : `مرور و جستجوی آگهی‌های خرید و فروش صنعتی در ${config.app.name.fa}.`;

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: catalogPathWithQuery(ROUTES.LISTINGS, query),
    },
    openGraph: {
      title,
      description,
      type: 'website',
    },
  };
}

export function buildCatalogItemListJsonLd(
  listings: Listing[],
  baseUrl: string,
  pathWithQuery: string
): Record<string, unknown> {
  const origin = baseUrl.replace(/\/$/, '');
  const path = pathWithQuery.startsWith('http')
    ? pathWithQuery
    : `${origin}${pathWithQuery.startsWith('/') ? pathWithQuery : `/${pathWithQuery}`}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'آگهی‌ها',
    numberOfItems: listings.length,
    itemListElement: listings.slice(0, 24).map((listing, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${origin}${ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}`,
      name: listing.title,
    })),
    url: path,
  };
}
