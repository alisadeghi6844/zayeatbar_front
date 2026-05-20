import { catalogFilterHref } from '@/features/browse-layout/lib/catalog-filter-url';
import { parseCatalogQuery } from '@/features/browse-layout/lib/catalog-query';
import type { Listing } from '@/types';

export type ListingCategorySegment = { id: string; name: string };

const baseCatalogQuery = parseCatalogQuery({});

function normalizeSegment(raw: unknown): ListingCategorySegment | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const id = typeof o.id === 'string' ? o.id.trim() : '';
  const name = typeof o.name === 'string' ? o.name.trim() : '';
  if (!id || !name) return null;
  return { id, name };
}

/**
 * از `category.path` (آرایه یا JSON string) به‌اضافهٔ برگ در صورت نبودن در path.
 */
export function getListingCategoryBreadcrumbSegments(listing: Listing): ListingCategorySegment[] {
  const cat = listing.category;
  const leafId = (cat?.id ?? listing.categoryId)?.trim();
  const leafName = cat?.name?.trim() || '—';

  if (!leafId) return [];

  if (!cat) {
    return [{ id: leafId, name: leafName }];
  }

  let rawPath: unknown = cat.path;

  if (typeof rawPath === 'string') {
    const t = rawPath.trim();
    if (t) {
      try {
        rawPath = JSON.parse(t) as unknown;
      } catch {
        rawPath = undefined;
      }
    } else {
      rawPath = undefined;
    }
  }

  const segments: ListingCategorySegment[] = [];
  if (Array.isArray(rawPath)) {
    for (const item of rawPath) {
      const seg = normalizeSegment(item);
      if (seg) segments.push(seg);
    }
  }

  if (segments.length === 0) {
    return [{ id: leafId, name: leafName }];
  }

  const last = segments[segments.length - 1];
  if (last.id !== leafId) {
    segments.push({ id: leafId, name: leafName });
  }

  return segments;
}

/** برای SEO و متن ساده — نام‌ها با ` / `. */
export function getListingCategoryBreadcrumbLabel(listing: Listing): string {
  const segs = getListingCategoryBreadcrumbSegments(listing);
  if (segs.length === 0) return listing.category?.name?.trim() || '';
  return segs.map((s) => s.name).join(' / ');
}

export function listingCategoryFilterHref(
  _listing: Listing,
  segment: ListingCategorySegment
): string {
  return catalogFilterHref(baseCatalogQuery, {
    categoryId: segment.id,
    categoryName: segment.name,
    page: 1,
  });
}
