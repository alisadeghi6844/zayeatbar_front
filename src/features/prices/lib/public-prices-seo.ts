import { config } from '@/config';
import { ROUTES } from '@/constants';
import type { PublicPriceCategoryTable } from '@/lib/public-prices-fetch';
import { absoluteUrl } from '@/lib/seo/site-base-url';
import type { Metadata } from 'next';

const SITE_NAME = config.app.name.fa;
const OG_IMAGE_PATH = config.branding.logoPath ?? '/images/logo.png';

const BASE_TITLE = 'قیمت ضایعات امروز';
const BASE_DESCRIPTION =
  'مشاهده قیمت لحظه‌ای ضایعات فلزی و غیرفلزی به تفکیک دسته؛ قیمت عمده و خرده هر محصول، جزئیات نمودار و ماشین‌حساب برآورد ارزش بار.';

export const PUBLIC_PRICES_FAQ = [
  {
    question: 'قیمت‌های این صفحه از کجا تأمین می‌شوند؟',
    answer:
      'نرخ‌ها از داده‌های بازار ضایعات بار جمع‌آوری و به‌صورت دوره‌ای به‌روزرسانی می‌شوند. مقدار نهایی معامله بسته به کیفیت، حجم و شرایط تحویل می‌تواند متفاوت باشد.',
  },
  {
    question: 'تفاوت قیمت عمده و خرده در کارت‌ها چیست؟',
    answer:
      'قیمت عمده معمولاً برای حجم بالا و معاملات بار اعلام می‌شود. قیمت خرده برای مقادیر کمتر و فروش جزئی مناسب‌تر است.',
  },
  {
    question: 'چطور قیمت دقیق یک محصول را ببینم؟',
    answer:
      'روی هر کارت کلیک کنید تا صفحه جزئیات همان محصول با نمودار روند قیمت و آگهی‌های مرتبط باز شود.',
  },
  {
    question: 'آیا می‌توانم ارزش تقریبی ضایعات خود را محاسبه کنم؟',
    answer:
      'بله. از بنر ماشین‌حساب در همین صفحه یا بخش «محاسبه قیمت ضایعات» نوع ماده، وزن و موقعیت را وارد کنید تا برآورد اولیه بگیرید.',
  },
] as const;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function resolveOgImage(siteUrl: string): string | undefined {
  if (!OG_IMAGE_PATH) return undefined;
  return siteUrl ? absoluteUrl(siteUrl, OG_IMAGE_PATH) : OG_IMAGE_PATH;
}

export type PublicPricesSeoContext = {
  canonicalPath: string;
  shouldIndex: boolean;
  title: string;
  description: string;
  keywords: string;
  categoryId?: string;
  categoryName?: string;
  searchName?: string;
};

export function resolvePublicPricesSeoContext(
  searchParams: SearchParams,
  groups: PublicPriceCategoryTable[]
): PublicPricesSeoContext {
  const categoryId = first(searchParams.category_id)?.trim();
  const searchName = first(searchParams.name)?.trim();
  const hasFilterParams = Boolean(
    first(searchParams.from_date) ||
      first(searchParams.to_date) ||
      first(searchParams.min_price) ||
      first(searchParams.max_price) ||
      first(searchParams.price_from) ||
      first(searchParams.price_to) ||
      first(searchParams.price_type)
  );

  const activeGroup = categoryId ? groups.find((g) => g.categoryId === categoryId) : undefined;
  const categoryName = activeGroup?.categoryName?.trim();

  const shouldIndex = !searchName && !hasFilterParams;
  const canonicalPath =
    categoryId && shouldIndex ? ROUTES.PRICES_BY_CATEGORY(categoryId) : ROUTES.PRICES;

  const categoryProductCount = activeGroup?.rows.length ?? 0;
  const totalProducts = groups.reduce((sum, g) => sum + g.rows.length, 0);
  const categoryNames = groups.map((g) => g.categoryName).filter(Boolean);

  let title = `${BASE_TITLE} | ${SITE_NAME}`;
  let description = BASE_DESCRIPTION;

  if (categoryName && shouldIndex) {
    title = `قیمت ${categoryName} | قیمت ضایعات امروز | ${SITE_NAME}`;
    description = `قیمت روز ${categoryName} در ${SITE_NAME}: ${categoryProductCount.toLocaleString('fa-IR')} محصول با نرخ عمده و خرده. ${BASE_DESCRIPTION.slice(0, 80)}…`;
  } else if (searchName) {
    title = `جستجوی «${searchName}» در قیمت ضایعات | ${SITE_NAME}`;
    description = `نتایج جستجو برای «${searchName}» در جدول قیمت ضایعات ${SITE_NAME}.`;
  }

  if (description.length > 165) {
    description = `${description.slice(0, 162)}…`;
  }

  const keywords = [
    'قیمت ضایعات',
    'قیمت ضایعات امروز',
    'قیمت ضایعات فلزی',
    'قیمت ضایعات غیرفلزی',
    'قیمت عمده ضایعات',
    'قیمت خرده ضایعات',
    categoryName ? `قیمت ${categoryName}` : null,
    ...categoryNames.slice(0, 4).map((name) => `قیمت ${name}`),
    SITE_NAME,
  ]
    .filter(Boolean)
    .join('، ');

  if (!shouldIndex && !searchName && totalProducts > 0) {
    description = BASE_DESCRIPTION;
  }

  return {
    canonicalPath,
    shouldIndex,
    title,
    description,
    keywords,
    categoryId: categoryId || undefined,
    categoryName,
    searchName: searchName || undefined,
  };
}

export function buildPublicPricesMetadata(
  context: PublicPricesSeoContext,
  siteUrl: string
): Metadata {
  const canonical = siteUrl ? absoluteUrl(siteUrl, context.canonicalPath) : context.canonicalPath;
  const ogImage = resolveOgImage(siteUrl);

  return {
    title: context.title,
    description: context.description,
    keywords: context.keywords,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    robots: context.shouldIndex
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: true, googleBot: { index: false, follow: true } },
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'fa_IR',
      siteName: SITE_NAME,
      url: canonical,
      title: context.title,
      description: context.description,
      images: ogImage ? [{ url: ogImage, alt: BASE_TITLE, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title: context.title,
      description: context.description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

function buildProductItemList(
  groups: PublicPriceCategoryTable[],
  origin: string,
  limit = 48
): Record<string, unknown> | null {
  const items: { name: string; url: string; position: number }[] = [];
  let position = 0;

  for (const group of groups) {
    for (const row of group.rows) {
      if (items.length >= limit) break;
      position += 1;
      items.push({
        name: row.productName,
        url: `${origin}${ROUTES.PRICE_DETAIL(row.key)}`,
        position,
      });
    }
    if (items.length >= limit) break;
  }

  if (!items.length) return null;

  return {
    '@type': 'ItemList',
    '@id': `${origin}${ROUTES.PRICES}#product-list`,
    name: 'فهرست قیمت محصولات ضایعات',
    numberOfItems: items.length,
    itemListElement: items.map((item) => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      url: item.url,
    })),
  };
}

export function buildPublicPricesJsonLd(
  groups: PublicPriceCategoryTable[],
  pageUrl: string,
  siteUrl: string,
  context: PublicPricesSeoContext
): Record<string, unknown> {
  const origin = siteUrl.replace(/\/$/, '');
  const homeUrl = `${origin}${ROUTES.HOME}`;
  const pricesUrl = `${origin}${ROUTES.PRICES}`;
  const ogImage = resolveOgImage(siteUrl);
  const publisher = {
    '@type': 'Organization',
    name: SITE_NAME,
    url: homeUrl,
  };

  const breadcrumbItems: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'خانه',
      item: homeUrl,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'قیمت ضایعات',
      item: pricesUrl,
    },
  ];

  if (context.categoryName && context.categoryId) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: context.categoryName,
      item: `${origin}${ROUTES.PRICES_BY_CATEGORY(context.categoryId)}`,
    });
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: context.title,
      description: context.description,
      inLanguage: 'fa-IR',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${homeUrl}#website`,
        name: SITE_NAME,
        url: homeUrl,
      },
      publisher,
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      ...(ogImage
        ? {
            primaryImageOfPage: {
              '@type': 'ImageObject',
              url: ogImage,
              caption: BASE_TITLE,
            },
          }
        : {}),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
    {
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      name: BASE_TITLE,
      description: BASE_DESCRIPTION,
      url: pageUrl,
      inLanguage: 'fa-IR',
      numberOfItems: groups.reduce((n, g) => n + g.rows.length, 0),
      about: groups.map((g) => ({
        '@type': 'Thing',
        name: g.categoryName,
        url: `${origin}${ROUTES.PRICES_BY_CATEGORY(g.categoryId)}`,
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: PUBLIC_PRICES_FAQ.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];

  const productList = buildProductItemList(groups, origin);
  if (productList) {
    graph.push(productList);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export { BASE_TITLE, BASE_DESCRIPTION, SITE_NAME };
