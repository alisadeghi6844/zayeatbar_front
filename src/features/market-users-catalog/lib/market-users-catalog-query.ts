import type { MarketUserSide } from '@/lib/public-market-users-fetch';

export type MarketCatalogUserType = 'INDIVIDUAL' | 'COMPANY';

export type MarketUsersCatalogQuery = {
  page: number;
  limit: number;
  search?: string;
  userType?: MarketCatalogUserType;
};

function one(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

function toPositiveInt(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return n;
}

export function parseMarketUsersCatalogQuery(
  raw: Record<string, string | string[] | undefined>
): MarketUsersCatalogQuery {
  const userTypeRaw = one(raw.userType)?.trim().toUpperCase();
  const userType: MarketCatalogUserType | undefined =
    userTypeRaw === 'INDIVIDUAL' || userTypeRaw === 'COMPANY' ? userTypeRaw : undefined;

  return {
    page: toPositiveInt(one(raw.page), 1),
    limit: Math.min(50, Math.max(1, toPositiveInt(one(raw.limit), 10))),
    search: one(raw.search)?.trim() || undefined,
    userType,
  };
}

export function marketUsersCatalogQueryToApiParams(
  query: MarketUsersCatalogQuery
): URLSearchParams {
  const params = new URLSearchParams();
  params.set('page', String(query.page));
  params.set('limit', String(query.limit));
  if (query.search) params.set('search', query.search);
  if (query.userType) params.set('userType', query.userType);
  return params;
}

export function mergeMarketUsersCatalogQuery(
  current: MarketUsersCatalogQuery,
  patch: Partial<MarketUsersCatalogQuery>
): MarketUsersCatalogQuery {
  const next: MarketUsersCatalogQuery = {
    ...current,
    ...patch,
    page: patch.page ?? current.page,
    limit: patch.limit ?? current.limit,
  };
  if ('userType' in patch && patch.userType === undefined) {
    next.userType = undefined;
  }
  if ('search' in patch && patch.search === undefined) {
    next.search = undefined;
  }
  return next;
}

export function marketUsersCatalogFilterHref(
  side: MarketUserSide,
  query: MarketUsersCatalogQuery,
  patch: Partial<MarketUsersCatalogQuery>
): string {
  const next = mergeMarketUsersCatalogQuery(query, patch);
  const params = marketUsersCatalogQueryToApiParams(next);
  const basePath = side === 'buyers' ? '/buyers' : '/sellers';
  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

export function marketCatalogUserTypeLabelFa(t: MarketCatalogUserType): string {
  return t === 'COMPANY' ? 'حقوقی' : 'حقیقی';
}

export function marketUsersCatalogQueryStableKey(query: MarketUsersCatalogQuery): string {
  const params = marketUsersCatalogQueryToApiParams({ ...query, page: 1 });
  params.delete('page');
  const keys = [...params.keys()].sort();
  return keys.map((key) => `${key}=${params.get(key) ?? ''}`).join('&');
}
