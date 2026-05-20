import { ROUTES } from '@/constants';
import { absoluteUrl, resolvePublicSiteBaseUrl } from '@/lib/seo/site-base-url';
import type { SeoPathRef } from '@/lib/seo/sitemap-collectors';
import type { MetadataRoute } from 'next';

/** حد نزدیک به سقف ۵۰٬۰۰۰ URL گوگل برای یک فایل sitemap — رزرو برای URLهای استاتیک. */
export const SITEMAP_MAX_URLS = 48_000;

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

function toLastModified(value: string | null | undefined): Date {
  if (!value?.trim()) return new Date();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

function staticEntry(
  baseUrl: string,
  path: string,
  opts: { changeFrequency: ChangeFrequency; priority: number; lastModified?: Date }
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(baseUrl, path),
    lastModified: opts.lastModified ?? new Date(),
    changeFrequency: opts.changeFrequency,
    priority: opts.priority,
  };
}

/** صفحات ثابت با اهمیت بالا برای SEO (بدون داشبورد و مسیرهای خصوصی). */
export function buildStaticSitemapSection(baseUrl: string): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    staticEntry(baseUrl, ROUTES.HOME, {
      changeFrequency: 'daily',
      priority: 1,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.LISTINGS, {
      changeFrequency: 'hourly',
      priority: 0.95,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.BUYERS, {
      changeFrequency: 'daily',
      priority: 0.9,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.SELLERS, {
      changeFrequency: 'daily',
      priority: 0.9,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.BLOG, {
      changeFrequency: 'daily',
      priority: 0.88,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.PRICES, {
      changeFrequency: 'daily',
      priority: 0.9,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.SCRAP_PRICE_CALCULATOR, {
      changeFrequency: 'weekly',
      priority: 0.88,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.POST_AD, {
      changeFrequency: 'weekly',
      priority: 0.85,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.POST_AD_SALE, {
      changeFrequency: 'weekly',
      priority: 0.82,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.POST_AD_BUY, {
      changeFrequency: 'weekly',
      priority: 0.82,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.ABOUT, {
      changeFrequency: 'monthly',
      priority: 0.65,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.CONTACT, {
      changeFrequency: 'monthly',
      priority: 0.7,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.FAQ, {
      changeFrequency: 'monthly',
      priority: 0.68,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.TERMS, {
      changeFrequency: 'yearly',
      priority: 0.55,
      lastModified: now,
    }),
    staticEntry(baseUrl, ROUTES.SECURE_AD_GUIDE, {
      changeFrequency: 'monthly',
      priority: 0.62,
      lastModified: now,
    }),
  ];
}

export function listingDetailEntries(
  baseUrl: string,
  refs: SeoPathRef[],
  budget: number
): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  for (const ref of refs) {
    if (out.length >= budget) break;
    const path = ROUTES.LISTING_PUBLIC_DETAIL(encodeURIComponent(ref.slug));
    out.push({
      url: absoluteUrl(baseUrl, path),
      lastModified: toLastModified(ref.updatedAt),
      changeFrequency: 'hourly',
      priority: 0.8,
    });
  }
  return out;
}

export function blogPostEntries(
  baseUrl: string,
  refs: SeoPathRef[],
  budget: number
): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  for (const ref of refs) {
    if (out.length >= budget) break;
    const path = `${ROUTES.BLOG}/${encodeURIComponent(ref.slug)}`;
    out.push({
      url: absoluteUrl(baseUrl, path),
      lastModified: toLastModified(ref.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.72,
    });
  }
  return out;
}

export function priceProductEntries(
  baseUrl: string,
  refs: SeoPathRef[],
  budget: number
): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  for (const ref of refs) {
    if (out.length >= budget) break;
    const path = ROUTES.PRICE_DETAIL(ref.slug);
    out.push({
      url: absoluteUrl(baseUrl, path),
      lastModified: toLastModified(ref.updatedAt),
      changeFrequency: 'daily',
      priority: 0.74,
    });
  }
  return out;
}

export function marketUserProfileEntries(
  baseUrl: string,
  refs: SeoPathRef[],
  budget: number
): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  for (const ref of refs) {
    if (out.length >= budget) break;
    const path = ROUTES.MARKET_USER_PROFILE(ref.slug);
    out.push({
      url: absoluteUrl(baseUrl, path),
      lastModified: toLastModified(ref.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.62,
    });
  }
  return out;
}

export type DynamicSitemapSections = {
  listings: SeoPathRef[];
  blog: SeoPathRef[];
  priceProducts: SeoPathRef[];
  users: SeoPathRef[];
};

/**
 * ترکیب نهایی با سهمیه‌بندی بودجه URL — اگر یک بخش خطا بدهد، در `sitemap.ts` آرایهٔ خالی می‌آید.
 */
export function mergeSitemapWithBudget(
  baseUrl: string,
  sections: DynamicSitemapSections
): MetadataRoute.Sitemap {
  const staticPart = buildStaticSitemapSection(baseUrl);
  const staticCount = staticPart.length;
  let remaining = Math.max(0, SITEMAP_MAX_URLS - staticCount);

  const listings = listingDetailEntries(baseUrl, sections.listings, remaining);
  remaining -= listings.length;

  const blog = blogPostEntries(baseUrl, sections.blog, remaining);
  remaining -= blog.length;

  const products = priceProductEntries(baseUrl, sections.priceProducts, remaining);
  remaining -= products.length;

  const users = marketUserProfileEntries(baseUrl, sections.users, remaining);

  return [...staticPart, ...listings, ...blog, ...products, ...users];
}

export function getSitemapBaseUrl(): string {
  return resolvePublicSiteBaseUrl();
}
