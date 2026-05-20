import { config } from '@/config';
import { ROUTES } from '@/constants';
import {
  formatMarketPriceLabel,
  formatPriceDetailUpdatedAt,
  resolveMarketAveragePrice,
} from '@/features/price-detail/lib/price-detail-display';
import { formatPriceToman } from '@/features/prices/lib/price-range-display';
import type { PublicPriceProductDetail } from '@/lib/public-prices-fetch';
import { absoluteUrl } from '@/lib/seo/site-base-url';
import type { Listing } from '@/types';
import type { Metadata } from 'next';

const PRICE_UNIT_LABEL = 'تومان هر کیلوگرم';
const OFFER_UNIT_DESCRIPTION = 'قیمت به ازای هر کیلوگرم (تومان)';

function resolvePriceDetailOgImage(siteUrl: string): string | undefined {
  const ogImagePath = config.branding.logoPath;
  if (!ogImagePath) return undefined;
  return siteUrl ? absoluteUrl(siteUrl, ogImagePath) : ogImagePath;
}

function formatRangeForSeo(min: number | null, max: number | null): string | null {
  const hasMin = typeof min === 'number' && min > 0;
  const hasMax = typeof max === 'number' && max > 0;
  if (!hasMin && !hasMax) return null;
  if (hasMin && hasMax && Math.round(min) !== Math.round(max)) {
    return `${formatPriceToman(min)} تا ${formatPriceToman(max)} ${PRICE_UNIT_LABEL}`;
  }
  const value = hasMax ? max : hasMin ? min : null;
  if (value === null) return null;
  return `${formatPriceToman(value)} ${PRICE_UNIT_LABEL}`;
}

export function buildPriceDetailPageTitle(detail: PublicPriceProductDetail): string {
  return `قیمت روز ${detail.productName} | ${config.app.name.fa}`;
}

export function buildPriceDetailDescription(detail: PublicPriceProductDetail): string {
  const retail = formatRangeForSeo(detail.retailMin, detail.retailMax);
  const wholesale = formatRangeForSeo(detail.wholesaleMin, detail.wholesaleMax);
  const updated = formatPriceDetailUpdatedAt(detail.updatedAt);
  const average = resolveMarketAveragePrice(detail);
  const averageLabel =
    average !== null && average > 0
      ? `میانگین بازار: ${formatMarketPriceLabel(average)} تومان هر کیلو`
      : null;

  const parts = [
    `قیمت روز ${detail.productName} در دسته ${detail.categoryName} در ${config.app.name.fa}.`,
    retail ? `قیمت خرده: ${retail}.` : null,
    wholesale ? `قیمت عمده: ${wholesale}.` : null,
    averageLabel,
    `آخرین بروزرسانی: ${updated}.`,
    'نمودار روند قیمت و آگهی‌های مرتبط خرید و فروش.',
  ];

  const text = parts.filter(Boolean).join(' ');
  return text.length > 165 ? `${text.slice(0, 162)}…` : text;
}

export function buildPriceDetailKeywords(detail: PublicPriceProductDetail): string {
  return [
    `قیمت ${detail.productName}`,
    `قیمت روز ${detail.productName}`,
    detail.categoryName,
    'قیمت ضایعات',
    'قیمت ضایعات امروز',
    'قیمت عمده ضایعات',
    'قیمت خرده ضایعات',
    config.app.name.fa,
  ].join('، ');
}

export function buildPriceDetailMetadata(
  detail: PublicPriceProductDetail,
  siteUrl: string
): Metadata {
  const path = ROUTES.PRICE_DETAIL(detail.productId);
  const canonical = siteUrl ? absoluteUrl(siteUrl, path) : path;
  const title = buildPriceDetailPageTitle(detail);
  const description = buildPriceDetailDescription(detail);
  const ogImage = resolvePriceDetailOgImage(siteUrl);

  return {
    title,
    description,
    keywords: buildPriceDetailKeywords(detail),
    authors: [{ name: config.app.name.fa }],
    creator: config.app.name.fa,
    publisher: config.app.name.fa,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: { canonical },
    openGraph: {
      type: 'article',
      locale: 'fa_IR',
      siteName: config.app.name.fa,
      url: canonical,
      title: `قیمت روز ${detail.productName}`,
      description,
      modifiedTime: detail.updatedAt ?? undefined,
      section: detail.categoryName,
      images: ogImage
        ? [{ url: ogImage, alt: `قیمت روز ${detail.productName}`, width: 1200, height: 630 }]
        : undefined,
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title: `قیمت روز ${detail.productName}`,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    category: detail.categoryName,
  };
}

export const PRICE_DETAIL_FAQ = [
  {
    question: 'قیمت نمایش‌داده‌شده در این صفحه چگونه تعیین می‌شود؟',
    answer:
      'قیمت‌ها از میانگین و بازهٔ نرخ‌های ثبت‌شده در بازار ضایعات بار استخراج می‌شوند و به‌صورت دوره‌ای به‌روزرسانی می‌گردند. مقدار نهایی معامله ممکن است بسته به کیفیت، حجم و شرایط تحویل متفاوت باشد.',
  },
  {
    question: 'تفاوت قیمت عمده و خرده در جدول چیست؟',
    answer:
      'قیمت عمده معمولاً برای خرید یا فروش حجم بالا (مثلاً بار کامل یا محمولهٔ بزرگ) اعلام می‌شود. قیمت خرده برای مقادیر کمتر و معاملات جزئی‌تر است.',
  },
  {
    question: 'آیا می‌توانم همین محصول را در سایت بفروشم یا بخرم؟',
    answer:
      'بله. از دکمه‌های ثبت آگهی فروش یا خرید در همین صفحه می‌توانید آگهی رایگان ثبت کنید، یا در بخش آگهی‌های مرتبط معامله‌گران فعال را ببینید.',
  },
] as const;

function buildProductOffers(
  detail: PublicPriceProductDetail,
  pageUrl: string
): Record<string, unknown>[] {
  const offers: Record<string, unknown>[] = [];

  const retailLow = detail.retailMin ?? detail.retailMax;
  const retailHigh = detail.retailMax ?? detail.retailMin;
  if (retailLow && retailLow > 0) {
    offers.push({
      '@type': 'AggregateOffer',
      name: 'قیمت خرده',
      priceCurrency: 'IRR',
      lowPrice: Math.round(retailLow),
      highPrice: Math.round(retailHigh && retailHigh > 0 ? retailHigh : retailLow),
      offerCount: 1,
      availability: 'https://schema.org/InStock',
      url: pageUrl,
      priceValidUntil: detail.updatedAt ?? undefined,
      description: OFFER_UNIT_DESCRIPTION,
    });
  }

  const wholesaleLow = detail.wholesaleMin ?? detail.wholesaleMax;
  const wholesaleHigh = detail.wholesaleMax ?? detail.wholesaleMin;
  if (wholesaleLow && wholesaleLow > 0) {
    offers.push({
      '@type': 'AggregateOffer',
      name: 'قیمت عمده',
      priceCurrency: 'IRR',
      lowPrice: Math.round(wholesaleLow),
      highPrice: Math.round(wholesaleHigh && wholesaleHigh > 0 ? wholesaleHigh : wholesaleLow),
      offerCount: 1,
      availability: 'https://schema.org/InStock',
      url: pageUrl,
      priceValidUntil: detail.updatedAt ?? undefined,
      description: OFFER_UNIT_DESCRIPTION,
    });
  }

  return offers;
}

function buildRelatedListingsItemList(
  listings: Listing[],
  pageUrl: string,
  siteUrl: string
): Record<string, unknown> | null {
  if (!listings.length || !siteUrl.startsWith('http')) return null;
  const origin = siteUrl.replace(/\/$/, '');

  return {
    '@type': 'ItemList',
    '@id': `${pageUrl}#related-listings`,
    name: 'آگهی‌های مرتبط',
    itemListElement: listings.map((listing, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: listing.title,
      url: `${origin}${ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}`,
    })),
  };
}

export function buildPriceDetailJsonLd(
  detail: PublicPriceProductDetail,
  pageUrl: string,
  siteUrl: string,
  relatedListings: Listing[] = []
): Record<string, unknown> {
  const origin = siteUrl.replace(/\/$/, '');
  const categoryListUrl = `${origin}${ROUTES.PRICES}?category_id=${encodeURIComponent(detail.categoryId)}`;
  const offers = buildProductOffers(detail, pageUrl);
  const ogImage = resolvePriceDetailOgImage(siteUrl);
  const publisher = {
    '@type': 'Organization',
    name: config.app.name.fa,
    url: `${origin}${ROUTES.HOME}`,
  };

  const product: Record<string, unknown> = {
    '@type': 'Product',
    '@id': `${pageUrl}#product`,
    name: detail.productName,
    description: buildPriceDetailDescription(detail),
    sku: detail.productSlug ?? detail.productId,
    category: detail.categoryName,
    url: pageUrl,
    brand: {
      '@type': 'Brand',
      name: config.app.name.fa,
    },
  };

  if (ogImage) {
    product.image = ogImage;
  }

  if (offers.length === 1) {
    product.offers = offers[0];
  } else if (offers.length > 1) {
    product.offers = offers;
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: buildPriceDetailPageTitle(detail),
      description: buildPriceDetailDescription(detail),
      inLanguage: 'fa-IR',
      dateModified: detail.updatedAt ?? undefined,
      publisher,
      about: {
        '@type': 'Thing',
        name: detail.categoryName,
        url: categoryListUrl,
      },
      ...(ogImage
        ? {
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: ogImage,
              caption: `قیمت روز ${detail.productName}`,
            },
          }
        : {}),
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${origin}${ROUTES.HOME}#website`,
        name: config.app.name.fa,
        url: `${origin}${ROUTES.HOME}`,
      },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      mainEntity: { '@id': `${pageUrl}#product` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'خانه',
          item: `${origin}${ROUTES.HOME}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'قیمت ضایعات',
          item: `${origin}${ROUTES.PRICES}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: detail.categoryName,
          item: categoryListUrl,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: detail.productName,
          item: pageUrl,
        },
      ],
    },
    product,
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: PRICE_DETAIL_FAQ.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];

  const relatedItemList = buildRelatedListingsItemList(relatedListings, pageUrl, siteUrl);
  if (relatedItemList) {
    graph.push(relatedItemList);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
