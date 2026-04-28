import { config } from '@/config';
import type { ApiResponse, Listing, PublicListingsMeta } from '@/types';

/** ISR جزئیات آگهیٔ عمومی (ثانیه) — با `export const revalidate` در `listings/[id]/page.tsx` یکسان بماند. */
export const PUBLIC_LISTING_DETAIL_REVALIDATE_SECONDS = 120;

export function publicListingDetailCacheTags(id: string): string[] {
  return ['listing-detail', `listing-detail:${id}`];
}

const emptyMeta = (): PublicListingsMeta => ({
  page: 1,
  limit: 18,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
});

function normalizeMeta(
  partial: Partial<PublicListingsMeta> | undefined,
  fallbackLimit: number
): PublicListingsMeta {
  const base = emptyMeta();
  if (!partial || typeof partial !== 'object') return { ...base, limit: fallbackLimit };
  return {
    page: typeof partial.page === 'number' && partial.page >= 1 ? partial.page : base.page,
    limit: typeof partial.limit === 'number' && partial.limit >= 1 ? partial.limit : fallbackLimit,
    total: typeof partial.total === 'number' && partial.total >= 0 ? partial.total : base.total,
    totalPages:
      typeof partial.totalPages === 'number' && partial.totalPages >= 0
        ? partial.totalPages
        : base.totalPages,
    hasNext: Boolean(partial.hasNext),
    hasPrev: Boolean(partial.hasPrev),
  };
}

function unwrapListingsBody(
  inner: unknown,
  fallbackLimit: number
): { listings: Listing[]; meta: PublicListingsMeta } {
  if (!inner || typeof inner !== 'object')
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  const obj = inner as { data?: unknown; meta?: unknown };
  const listings = Array.isArray(obj.data) ? (obj.data as Listing[]) : [];
  const meta = normalizeMeta(obj.meta as Partial<PublicListingsMeta>, fallbackLimit);
  return { listings, meta };
}

/** پاسخ خام API (با یا بدون wrapper استاندارد) */
export function unwrapPublicListingsResponse(
  raw: unknown,
  fallbackLimit: number
): { listings: Listing[]; meta: PublicListingsMeta } {
  if (!raw || typeof raw !== 'object')
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };

  if ('success' in raw && 'data' in raw) {
    const wrapped = raw as ApiResponse<unknown>;
    const inner = wrapped.data;
    if (inner && typeof inner === 'object' && 'data' in inner) {
      return unwrapListingsBody(inner, fallbackLimit);
    }
    if (Array.isArray(inner)) {
      return { listings: inner as Listing[], meta: normalizeMeta(undefined, fallbackLimit) };
    }
  }

  if ('data' in raw && 'meta' in raw) {
    return unwrapListingsBody(raw, fallbackLimit);
  }

  return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
}

/**
 * دریافت کاتالوگ عمومی آگهی‌ها — بدون کوکی/بدون axios؛ مناسب RSC و کش Next.
 */
export async function fetchPublicListings(apiQuery: URLSearchParams): Promise<{
  listings: Listing[];
  meta: PublicListingsMeta;
}>;
export async function fetchPublicListings(
  apiQuery: URLSearchParams,
  init?: RequestInit
): Promise<{
  listings: Listing[];
  meta: PublicListingsMeta;
}>;
export async function fetchPublicListings(
  apiQuery: URLSearchParams,
  init?: RequestInit
): Promise<{
  listings: Listing[];
  meta: PublicListingsMeta;
}> {
  const limitRaw = apiQuery.get('limit');
  const fallbackLimit = limitRaw ? Number.parseInt(limitRaw, 10) || 18 : 18;

  const base = config.api.baseUrl.replace(/\/$/, '');
  const url = `${base}/listings?${apiQuery.toString()}`;

  let res: Response;
  try {
    const requestInit: RequestInit = {
      headers: { Accept: 'application/json' },
      ...(init ?? {}),
    };
    if (!requestInit.cache && !requestInit.next) {
      requestInit.cache = 'no-store';
    }
    res = await fetch(url, {
      ...requestInit,
    });
  } catch {
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  }

  if (!res.ok) {
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  }

  try {
    const raw: unknown = await res.json();
    return unwrapPublicListingsResponse(raw, fallbackLimit);
  } catch {
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  }
}

/** بدنهٔ JSON جزئیات آگهی (با یا بدون wrapper) را به `Listing` تبدیل می‌کند — بدون وابستگی به Next. */
export function parsePublicListingDetailResponse(raw: unknown): Listing | null {
  if (raw && typeof raw === 'object' && 'success' in raw && 'data' in raw) {
    const d = (raw as ApiResponse<unknown>).data;
    if (d && typeof d === 'object' && 'id' in d) return d as Listing;
  }
  if (raw && typeof raw === 'object' && 'data' in raw && !('success' in raw)) {
    const d = (raw as { data: unknown }).data;
    if (d && typeof d === 'object' && 'id' in d) return d as Listing;
  }
  if (raw && typeof raw === 'object' && 'id' in raw) return raw as Listing;
  return null;
}

/**
 * جزئیات آگهی برای RSC با کش دادهٔ Next (ISR).
 * بدون `Authorization` تا پاسخ برای همهٔ کاربران یکسان بماند و کش معتبر باشد؛
 * فیلد `owner` را در کلاینت با `ListingService.getListingById` هیدرات کنید.
 */
export async function fetchPublicListingByIdCached(id: string): Promise<Listing | null> {
  const base = config.api.baseUrl.replace(/\/$/, '');
  const url = `${base}/listings/${encodeURIComponent(id)}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: {
        revalidate: PUBLIC_LISTING_DETAIL_REVALIDATE_SECONDS,
        tags: publicListingDetailCacheTags(id),
      },
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    return parsePublicListingDetailResponse(raw);
  } catch {
    return null;
  }
}

/**
 * دریافت آگهی‌های مرتبط یک آگهی برای SSR/SEO.
 * API: GET /listings/:id/related?page=1&limit=8
 */
export async function fetchRelatedPublicListings(
  id: string,
  apiQuery?: URLSearchParams,
  init?: RequestInit
): Promise<{
  listings: Listing[];
  meta: PublicListingsMeta;
}> {
  const fallbackLimitRaw = apiQuery?.get('limit');
  const fallbackLimit = fallbackLimitRaw ? Number.parseInt(fallbackLimitRaw, 10) || 8 : 8;
  const base = config.api.baseUrl.replace(/\/$/, '');
  const safeId = encodeURIComponent(id);
  const query = apiQuery?.toString().trim() ? `?${apiQuery.toString()}` : '';
  const url = `${base}/listings/${safeId}/related${query}`;

  let res: Response;
  try {
    const requestInit: RequestInit = {
      headers: { Accept: 'application/json' },
      ...(init ?? {}),
    };
    if (!requestInit.cache && !requestInit.next) {
      requestInit.cache = 'no-store';
    }
    res = await fetch(url, requestInit);
  } catch {
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  }

  if (!res.ok) {
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  }

  try {
    const raw: unknown = await res.json();
    return unwrapPublicListingsResponse(raw, fallbackLimit);
  } catch {
    return { listings: [], meta: normalizeMeta(undefined, fallbackLimit) };
  }
}
