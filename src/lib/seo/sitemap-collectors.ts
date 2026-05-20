import { PAGINATION } from '@/constants';
import {
  type BlogCatalogQuery,
  blogCatalogQueryToApiParams,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  type CatalogQuery,
  catalogQueryToApiParams,
} from '@/features/browse-layout/lib/catalog-query';
import { fetchPublicBlogPosts } from '@/lib/public-blog-fetch';
import { fetchPublicListings } from '@/lib/public-listings-fetch';
import { type MarketUserSide, fetchPublicMarketUsers } from '@/lib/public-market-users-fetch';
import { fetchPublicPriceProductSeoRefs } from '@/lib/public-prices-fetch';
import type { Listing } from '@/types';

/** مرجع سبک برای یک URL پویا — `slug` همان بخش مسیر پس از پیش‌وند صفحه (مثلاً id آگهی). */
export type SeoPathRef = {
  slug: string;
  /** ISO یا مقدار قابل parse برای `lastModified`؛ اگر نبود از تاریخ build استفاده می‌شود. */
  updatedAt: string | null | undefined;
};

const SITEMAP_LISTING_INIT: RequestInit = {
  next: { revalidate: 300, tags: ['sitemap', 'sitemap-listings'] },
};

const SITEMAP_BLOG_INIT: RequestInit = {
  next: { revalidate: 300, tags: ['sitemap', 'sitemap-blog'] },
};

const SITEMAP_USERS_INIT: RequestInit = {
  next: { revalidate: 300, tags: ['sitemap', 'sitemap-users'] },
};

const SITEMAP_PRICES_INIT: RequestInit = {
  next: { revalidate: 300, tags: ['sitemap', 'sitemap-price-products'] },
};

/** جلوگیری از حلقهٔ بی‌نهایت در صورت باگ متای API */
const MAX_PAGES_PER_FEED = 500;

function pickListingTimestamp(listing: Listing): string | undefined {
  return listing.updatedAt || listing.publishedAt || listing.createdAt;
}

function pickUserTimestamp(u: {
  updatedAt?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
}): string | undefined {
  const a = u.updatedAt?.trim();
  if (a) return a;
  const b = u.lastLoginAt?.trim();
  if (b) return b;
  return u.createdAt?.trim();
}

/**
 * تمام صفحات کاتالوگ آگهی — فقط `id` و timestamp از هر آیتم (بدون fetch جزئیات هر آگهی).
 */
export async function collectAllPublicListingSeoRefs(): Promise<SeoPathRef[]> {
  const limit = Math.min(100, PAGINATION.MAX_PAGE_SIZE);
  const out: SeoPathRef[] = [];
  let page = 1;

  while (page <= MAX_PAGES_PER_FEED) {
    const query: CatalogQuery = {
      sort: 'NEWEST',
      page,
      limit,
    };
    const params = catalogQueryToApiParams(query);
    const { listings, meta } = await fetchPublicListings(params, SITEMAP_LISTING_INIT);

    for (const listing of listings) {
      const id = listing.id?.trim();
      if (!id) continue;
      out.push({ slug: id, updatedAt: pickListingTimestamp(listing) });
    }

    if (!meta.hasNext || page >= meta.totalPages) break;
    page += 1;
  }

  return out;
}

/**
 * تمام مقالات — endpoint لیست وبلاگ؛ فقط شناسهٔ مسیر و `publishedAt`.
 */
export async function collectAllPublicBlogSeoRefs(): Promise<SeoPathRef[]> {
  const limit = Math.min(100, PAGINATION.MAX_PAGE_SIZE);
  const out: SeoPathRef[] = [];
  let page = 1;

  while (page <= MAX_PAGES_PER_FEED) {
    const query: BlogCatalogQuery = {
      page,
      limit,
      sort: 'NEWEST',
    };
    const params = blogCatalogQueryToApiParams(query);
    const { posts, meta } = await fetchPublicBlogPosts(params, SITEMAP_BLOG_INIT);

    for (const post of posts) {
      const id = post.id?.trim();
      if (!id) continue;
      out.push({ slug: id, updatedAt: post.publishedAt ?? null });
    }

    if (!meta.hasNext || page >= meta.totalPages) break;
    page += 1;
  }

  return out;
}

async function collectMarketUsersOneSide(side: MarketUserSide): Promise<SeoPathRef[]> {
  const limit = Math.min(100, PAGINATION.MAX_PAGE_SIZE);
  const out: SeoPathRef[] = [];
  let page = 1;

  while (page <= MAX_PAGES_PER_FEED) {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));

    const { users, meta } = await fetchPublicMarketUsers(side, params, SITEMAP_USERS_INIT);

    for (const u of users) {
      const id = u.id?.trim();
      if (!id) continue;
      out.push({ slug: id, updatedAt: pickUserTimestamp(u) });
    }

    if (!meta.hasNext || page >= meta.totalPages) break;
    page += 1;
  }

  return out;
}

/**
 * خریداران + فروشندگان؛ ادغام با جدیدترین timestamp در صورت تکرار id.
 */
export async function collectAllPublicMarketUserSeoRefs(): Promise<SeoPathRef[]> {
  const [buyers, sellers] = await Promise.all([
    collectMarketUsersOneSide('buyers'),
    collectMarketUsersOneSide('sellers'),
  ]);

  const merged = new Map<string, string | null | undefined>();

  const consider = (ref: SeoPathRef) => {
    const prev = merged.get(ref.slug);
    const next = ref.updatedAt ?? null;
    if (prev === undefined) {
      merged.set(ref.slug, next);
      return;
    }
    if (!prev && next) {
      merged.set(ref.slug, next);
      return;
    }
    if (prev && next && next > prev) merged.set(ref.slug, next);
  };

  for (const b of buyers) consider(b);
  for (const s of sellers) consider(s);

  return [...merged.entries()].map(([slug, updatedAt]) => ({ slug, updatedAt }));
}

/** صفحات تک‌محصول مرتبط با قیمت روز (`/prices/[id]`). */
export async function collectAllPublicPriceProductSeoRefs(): Promise<SeoPathRef[]> {
  const rows = await fetchPublicPriceProductSeoRefs({}, SITEMAP_PRICES_INIT);
  return rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt }));
}
