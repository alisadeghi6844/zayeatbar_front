import { publicApiBaseUrl, publicApiUrl } from '@/lib/public-api-url';

export const PUBLIC_PRICES_REVALIDATE_SECONDS = 180;

const PRICE_PRODUCTS_PATH = '/price/products';

type PriceType = 'any' | 'wholesale' | 'retail';

interface PricePayload {
  priceId?: string;
  product_id?: string;
  wholesale_price?: number;
  retail_price?: number;
  createdAt?: string;
  updatedAt?: string;
  product?: {
    id?: string;
    name?: string;
    slug?: string;
    createdAt?: string;
    updatedAt?: string;
    category?: {
      _id?: string;
      id?: string;
      name?: string;
      slug?: string;
      parent_id?: string | null;
      description?: string | null;
      source?: string | null;
      createdAt?: string;
      updatedAt?: string;
    };
  };
}

interface GroupedResponseItem {
  categoryName?: string;
  categoryId?: string;
  category?: {
    id?: string;
    name?: string;
    slug?: string;
    parent_id?: string | null;
  };
  data?: PricePayload[][];
}

export interface PublicPricesQuery {
  name?: string;
  category_id?: string;
  from_date?: string;
  to_date?: string;
  min_price?: number;
  max_price?: number;
  price_from?: number;
  price_to?: number;
  price_type?: PriceType;
}

export interface PublicPriceRow {
  key: string;
  productName: string;
  wholesaleMin: number | null;
  wholesaleMax: number | null;
  retailMin: number | null;
  retailMax: number | null;
}

export interface PublicPriceCategoryTable {
  categoryId: string;
  categoryName: string;
  inquiryAt: string | null;
  rows: PublicPriceRow[];
}

function toNumberOrNull(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function computeRange(values: Array<number | null>): { min: number | null; max: number | null } {
  const normalized = values.filter((value): value is number => typeof value === 'number');
  if (!normalized.length) return { min: null, max: null };
  if (normalized.length === 1) {
    const base = normalized[0];
    const tolerance = base * 0.03;
    return {
      min: Math.max(0, base - tolerance),
      max: base + tolerance,
    };
  }
  return {
    min: Math.min(...normalized),
    max: Math.max(...normalized),
  };
}

function categorySortPriority(name: string): number {
  const normalized = name.replace(/\s+/g, '').toLowerCase();
  if (normalized.includes('غیرفلزی') || (normalized.includes('غیر') && normalized.includes('فلزی')))
    return 1;
  if (normalized.includes('فلزی')) return 0;
  if (
    normalized.includes('الکتریکی') ||
    normalized.includes('الکریکی') ||
    normalized.includes('الکترونیکی')
  )
    return 2;
  return 99;
}

function mapCategory(payload: GroupedResponseItem, index: number): PublicPriceCategoryTable {
  const products = Array.isArray(payload.data) ? payload.data : [];

  // Latest-N price rows across all products in this category.
  const timestamps = products
    .flatMap((priceRows) =>
      Array.isArray(priceRows)
        ? priceRows
            .map((row) => row.updatedAt || row.createdAt)
            .filter((v): v is string => Boolean(v))
        : []
    )
    .filter((value): value is string => Boolean(value));

  const categoryId = payload.categoryId ?? payload.category?.id ?? `category-${index}`;
  const categoryName = payload.categoryName ?? payload.category?.name ?? `دسته ${index + 1}`;

  return {
    categoryId,
    categoryName,
    inquiryAt: timestamps.length ? (timestamps.sort().at(-1) ?? null) : null,
    rows: products.map((priceRows, rowIndex) => {
      const rows = Array.isArray(priceRows) ? priceRows : [];
      const first = rows[0];
      const product = first?.product;

      const wholesaleRange = computeRange(rows.map((item) => toNumberOrNull(item.wholesale_price)));
      const retailRange = computeRange(rows.map((item) => toNumberOrNull(item.retail_price)));

      const productId = resolvePriceProductRouteId(first);
      const productName = product?.name?.trim() || `محصول ${rowIndex + 1}`;

      return {
        key: productId ?? `${productName}-${rowIndex}`,
        productName,
        wholesaleMin: wholesaleRange.min,
        wholesaleMax: wholesaleRange.max,
        retailMin: retailRange.min,
        retailMax: retailRange.max,
      };
    }),
  };
}

function toQueryString(query: PublicPricesQuery): string {
  const params = new URLSearchParams();
  if (query.name?.trim()) params.set('name', query.name.trim());
  if (query.category_id?.trim()) params.set('category_id', query.category_id.trim());
  if (query.from_date?.trim()) params.set('from_date', query.from_date.trim());
  if (query.to_date?.trim()) params.set('to_date', query.to_date.trim());
  if (typeof query.min_price === 'number') params.set('min_price', String(query.min_price));
  if (typeof query.max_price === 'number') params.set('max_price', String(query.max_price));
  if (typeof query.price_from === 'number') params.set('price_from', String(query.price_from));
  if (typeof query.price_to === 'number') params.set('price_to', String(query.price_to));
  if (query.price_type) params.set('price_type', query.price_type);
  return params.toString();
}

function groupedPriceProductsPayloadFromRaw(raw: unknown): unknown[] {
  const root = asRecord(raw);
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(root.data)) return root.data as unknown[];
  return [];
}

export interface PublicPriceHistoryPoint {
  date: string;
  wholesalePrice: number | null;
  retailPrice: number | null;
}

export type PublicPriceTrendDirection = 'up' | 'down' | 'stable';

export interface PublicPriceSideTrend {
  direction: PublicPriceTrendDirection;
  changePercent: number;
  currentPrice: number | null;
  basePrice: number | null;
  baseDate: string | null;
}

export interface PublicPriceTrend3Days {
  periodDays: number;
  wholesale: PublicPriceSideTrend;
  retail: PublicPriceSideTrend;
}

export type PublicPriceTrendPeriod = 'weekly' | 'monthly' | 'yearly';

export interface PublicPriceTrendPoint {
  label: string;
  date: string;
  wholesalePrice: number | null;
  retailPrice: number | null;
  priceRecordedAt: string | null;
}

export interface PublicPriceProductTrend {
  productId: string;
  productName: string;
  period: PublicPriceTrendPeriod;
  pointCount: number;
  points: PublicPriceTrendPoint[];
}

export interface PublicPriceProductDetail {
  productId: string;
  productName: string;
  productSlug: string | null;
  categoryId: string;
  categoryName: string;
  updatedAt: string | null;
  wholesaleMin: number | null;
  wholesaleMax: number | null;
  retailMin: number | null;
  retailMax: number | null;
  /** رکوردهای اخیر از API جزئیات (حداکثر ۶) */
  history: PublicPriceHistoryPoint[];
  trend3Days: PublicPriceTrend3Days | null;
}

/**
 * فقط شناسهٔ محصول و جدیدترین timestamp مرتبط با قیمت — برای sitemap بدون ساخت جدول کامل UI.
 */
export type PublicPriceProductSeoRef = {
  /** شناسهٔ مسیر `/prices/[slug]` (همان منطق `mapCategory`) */
  slug: string;
  updatedAt: string | null;
};

function productMatchesRouteId(first: PricePayload | undefined, routeId: string): boolean {
  const id = resolvePriceProductRouteId(first);
  if (id === routeId) return true;
  const slug = first?.product?.slug?.trim();
  return Boolean(slug && slug === routeId);
}

export function extractPublicPriceProductDetailFromPayload(
  productId: string,
  payload: unknown[]
): PublicPriceProductDetail | null {
  const normalizedId = productId.trim();
  if (!normalizedId) return null;

  for (let groupIndex = 0; groupIndex < payload.length; groupIndex++) {
    const item = payload[groupIndex] as GroupedResponseItem;
    const products = Array.isArray(item.data) ? item.data : [];
    const groupCategoryId = item.categoryId ?? item.category?.id ?? `category-${groupIndex}`;
    const groupCategoryName = item.categoryName ?? item.category?.name ?? `دسته ${groupIndex + 1}`;

    for (let rowIndex = 0; rowIndex < products.length; rowIndex++) {
      const priceRows = products[rowIndex];
      const rows = Array.isArray(priceRows) ? priceRows : [];
      const first = rows[0] as PricePayload | undefined;
      if (!productMatchesRouteId(first, normalizedId)) continue;

      const id = resolvePriceProductRouteId(first) ?? normalizedId;

      const product = first?.product;
      const productCategory = product?.category;
      const categoryId = String(productCategory?._id ?? productCategory?.id ?? groupCategoryId);
      const categoryName =
        String(productCategory?.name ?? groupCategoryName).trim() || groupCategoryName;
      const productName = product?.name?.trim() || `محصول ${rowIndex + 1}`;
      const productSlug = product?.slug?.trim() || null;

      const history = rows
        .map((row) => ({
          date: row.updatedAt || row.createdAt || '',
          wholesalePrice: toNumberOrNull(row.wholesale_price),
          retailPrice: toNumberOrNull(row.retail_price),
        }))
        .filter((point) => Boolean(point.date))
        .sort((a, b) => a.date.localeCompare(b.date));

      const wholesaleRange = computeRange(rows.map((row) => toNumberOrNull(row.wholesale_price)));
      const retailRange = computeRange(rows.map((row) => toNumberOrNull(row.retail_price)));

      const stamps = history.map((point) => point.date).sort();
      const updatedAt = stamps.length ? (stamps.at(-1) ?? null) : null;

      return {
        productId: id,
        productName,
        productSlug,
        categoryId: String(categoryId),
        categoryName,
        updatedAt,
        wholesaleMin: wholesaleRange.min,
        wholesaleMax: wholesaleRange.max,
        retailMin: retailRange.min,
        retailMax: retailRange.max,
        history,
        trend3Days: null,
      };
    }
  }

  return null;
}

function mergeIsoMax(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

export function extractPublicPriceProductSeoRefsFromPayload(
  payload: unknown[]
): PublicPriceProductSeoRef[] {
  const bySlug = new Map<string, string | null>();

  for (const rawItem of payload) {
    const item = rawItem as GroupedResponseItem;
    const products = Array.isArray(item.data) ? item.data : [];
    for (let rowIndex = 0; rowIndex < products.length; rowIndex++) {
      const priceRows = products[rowIndex];
      const rows = Array.isArray(priceRows) ? priceRows : [];
      const first = rows[0] as PricePayload | undefined;
      const product = first?.product;
      const routeId = resolvePriceProductRouteId(first);
      if (!routeId) continue;
      const slug = routeId;
      if (!slug) continue;

      const stamps: string[] = [];
      for (const r of rows) {
        if (r.updatedAt) stamps.push(r.updatedAt);
        if (r.createdAt) stamps.push(r.createdAt);
      }
      if (product?.updatedAt) stamps.push(product.updatedAt);
      if (product?.createdAt) stamps.push(product.createdAt);
      stamps.sort();
      const rowMax = stamps.length ? (stamps.at(-1) ?? null) : null;
      bySlug.set(slug, mergeIsoMax(bySlug.get(slug) ?? null, rowMax));
    }
  }

  return [...bySlug.entries()].map(([slug, updatedAt]) => ({ slug, updatedAt }));
}

function shouldLogPriceApi(): boolean {
  return process.env.NODE_ENV !== 'production';
}

function logPriceApi(scope: string, payload: Record<string, unknown>): void {
  if (!shouldLogPriceApi()) return;
  console.log(`[price-api:${scope}]`, payload);
}

async function readPriceApiJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { _rawText: text };
  }
}

function apiErrorMessage(raw: unknown): string | undefined {
  const root = asRecord(raw);
  const message = root.message;
  if (typeof message === 'string') return message;
  if (Array.isArray(message)) return message.map(String).join(', ');
  return undefined;
}

/** شناسهٔ عددی/رشته‌ای محصول برای مسیر و API جزئیات — نه slug */
function resolvePriceProductRouteId(first?: PricePayload): string | null {
  const product = first?.product;
  const raw = product?.id ?? first?.product_id;
  if (raw === undefined || raw === null) return null;
  const id = String(raw).trim();
  return id || null;
}

function unwrapPriceApiData(raw: unknown): unknown | null {
  if (!raw || typeof raw !== 'object') return null;
  const wrapped = raw as { success?: unknown; data?: unknown };
  if ('data' in wrapped && wrapped.data !== undefined) return wrapped.data;
  return raw;
}

function mapPriceSideTrend(value: unknown): PublicPriceSideTrend {
  const row = asRecord(value);
  const directionRaw = String(row.direction ?? 'stable');
  const direction: PublicPriceTrendDirection =
    directionRaw === 'up' || directionRaw === 'down' ? directionRaw : 'stable';

  return {
    direction,
    changePercent: toNumberOrNull(row.changePercent) ?? 0,
    currentPrice: toNumberOrNull(row.currentPrice),
    basePrice: toNumberOrNull(row.basePrice),
    baseDate: typeof row.baseDate === 'string' ? row.baseDate : null,
  };
}

function mapTrend3Days(value: unknown): PublicPriceTrend3Days | null {
  const row = asRecord(value);
  if (!Object.keys(row).length) return null;

  return {
    periodDays: typeof row.periodDays === 'number' ? row.periodDays : 3,
    wholesale: mapPriceSideTrend(row.wholesale),
    retail: mapPriceSideTrend(row.retail),
  };
}

function mapPricePayloadToHistoryPoint(row: PricePayload): PublicPriceHistoryPoint | null {
  const date = row.updatedAt || row.createdAt || '';
  if (!date) return null;
  return {
    date,
    wholesalePrice: toNumberOrNull(row.wholesale_price),
    retailPrice: toNumberOrNull(row.retail_price),
  };
}

function mapPriceDetailFromApi(data: unknown): PublicPriceProductDetail | null {
  const root = asRecord(data);
  const product = asRecord(root.product);
  const latestPrice = asRecord(root.latestPrice);
  const rootCategory = asRecord(root.rootCategory);
  const productCategory = asRecord(product.category);

  const productId = String(product.id ?? latestPrice.product_id ?? '').trim();
  if (!productId) return null;

  const productName = String(product.name ?? '').trim() || 'محصول';
  const productSlug =
    typeof product.slug === 'string' && product.slug.trim() ? product.slug.trim() : null;

  // دستهٔ مستقیم محصول (مثلاً «ضایعات آهن و چدن») — نه rootCategory والد
  const categoryId = String(
    productCategory._id ?? productCategory.id ?? rootCategory.id ?? ''
  ).trim();
  const categoryName = String(productCategory.name ?? rootCategory.name ?? 'دسته').trim();

  const recentRows = Array.isArray(root.recentPrices) ? (root.recentPrices as PricePayload[]) : [];
  const historyFromRecent = recentRows
    .map(mapPricePayloadToHistoryPoint)
    .filter((point): point is PublicPriceHistoryPoint => point !== null)
    .sort((a, b) => a.date.localeCompare(b.date));

  const latestHistory = mapPricePayloadToHistoryPoint(latestPrice as PricePayload);
  const history =
    historyFromRecent.length > 0 ? historyFromRecent : latestHistory ? [latestHistory] : [];

  const priceRowsForRange =
    recentRows.length > 0
      ? recentRows
      : latestPrice.wholesale_price !== undefined || latestPrice.retail_price !== undefined
        ? [latestPrice as PricePayload]
        : [];

  const wholesaleRange = computeRange(
    priceRowsForRange.map((row) => toNumberOrNull(row.wholesale_price))
  );
  const retailRange = computeRange(
    priceRowsForRange.map((row) => toNumberOrNull(row.retail_price))
  );

  const updatedAt =
    (typeof latestPrice.updatedAt === 'string' && latestPrice.updatedAt) ||
    (typeof latestPrice.createdAt === 'string' && latestPrice.createdAt) ||
    (history.length ? (history.at(-1)?.date ?? null) : null);

  return {
    productId,
    productName,
    productSlug,
    categoryId: categoryId || productId,
    categoryName,
    updatedAt,
    wholesaleMin: wholesaleRange.min,
    wholesaleMax: wholesaleRange.max,
    retailMin: retailRange.min,
    retailMax: retailRange.max,
    history,
    trend3Days: mapTrend3Days(root.trend3Days),
  };
}

function mapPriceTrendFromApi(data: unknown): PublicPriceProductTrend | null {
  const root = asRecord(data);
  const periodRaw = String(root.period ?? '');
  const period: PublicPriceTrendPeriod | null =
    periodRaw === 'weekly' || periodRaw === 'monthly' || periodRaw === 'yearly' ? periodRaw : null;
  if (!period) return null;

  const productId = String(root.productId ?? '').trim();
  if (!productId) return null;

  const pointsRaw = Array.isArray(root.points) ? root.points : [];
  const points: PublicPriceTrendPoint[] = pointsRaw.map((item) => {
    const row = asRecord(item);
    return {
      label: String(row.label ?? ''),
      date: String(row.date ?? ''),
      wholesalePrice: toNumberOrNull(row.wholesale_price),
      retailPrice: toNumberOrNull(row.retail_price),
      priceRecordedAt: typeof row.priceRecordedAt === 'string' ? row.priceRecordedAt : null,
    };
  });

  return {
    productId,
    productName: String(root.productName ?? '').trim() || 'محصول',
    period,
    pointCount: typeof root.pointCount === 'number' ? root.pointCount : points.length,
    points,
  };
}

async function fetchGroupedPriceProductsPayload(
  query: PublicPricesQuery,
  init?: RequestInit,
  logScope = 'list'
): Promise<unknown[]> {
  const params = new URLSearchParams(toQueryString(query));
  const url = publicApiUrl(PRICE_PRODUCTS_PATH, params.toString() ? params : undefined);

  const requestInit: RequestInit = {
    headers: { Accept: 'application/json' },
    next: {
      revalidate: PUBLIC_PRICES_REVALIDATE_SECONDS,
      tags: ['public-prices-grouped'],
    },
    ...init,
  };

  logPriceApi(`${logScope}:request`, {
    url,
    query,
    apiBase: publicApiBaseUrl(),
  });

  try {
    const response = await fetch(url, requestInit);
    const raw = await readPriceApiJson(response);
    const payload = groupedPriceProductsPayloadFromRaw(raw);

    logPriceApi(`${logScope}:response`, {
      url,
      status: response.status,
      ok: response.ok,
      message: apiErrorMessage(raw),
      categoryCount: Array.isArray(payload) ? payload.length : 0,
      body: raw,
    });

    if (!response.ok) return [];

    return payload;
  } catch (error) {
    logPriceApi(`${logScope}:error`, {
      url,
      error: error instanceof Error ? error.message : String(error),
    });
    return [];
  }
}

/** برای sitemap: همان endpoint قیمت‌ها، فقط slug محصول + آخرین زمان به‌روزرسانی. */
export async function fetchPublicPriceProductSeoRefs(
  query: PublicPricesQuery = {},
  init?: RequestInit
): Promise<PublicPriceProductSeoRef[]> {
  const payload = await fetchGroupedPriceProductsPayload(query, init);
  return extractPublicPriceProductSeoRefsFromPayload(payload);
}

export type FetchPublicPricesOptions = {
  init?: RequestInit;
  /** برچسب لاگ dev — مثلاً `home` برای صفحه اصلی */
  logScope?: string;
};

export async function fetchPublicPrices(
  query: PublicPricesQuery,
  options?: FetchPublicPricesOptions
): Promise<PublicPriceCategoryTable[]> {
  const logScope = options?.logScope ?? 'list';

  try {
    const payload = await fetchGroupedPriceProductsPayload(query, options?.init, logScope);
    const mapped = payload.map((item, index) => mapCategory(item as GroupedResponseItem, index));
    const sorted = mapped.sort((a, b) => {
      const priorityDiff =
        categorySortPriority(a.categoryName) - categorySortPriority(b.categoryName);
      if (priorityDiff !== 0) return priorityDiff;
      return a.categoryName.localeCompare(b.categoryName, 'fa');
    });

    logPriceApi(`${logScope}:mapped`, {
      categoryCount: sorted.length,
      rowCount: sorted.reduce((sum, group) => sum + group.rows.length, 0),
      categories: sorted.map((g) => ({
        categoryId: g.categoryId,
        categoryName: g.categoryName,
        rows: g.rows.length,
      })),
    });

    return sorted;
  } catch (error) {
    logPriceApi(`${logScope}:map-error`, {
      error: error instanceof Error ? error.message : String(error),
    });
    return [];
  }
}

export async function fetchPublicPriceProductDetail(
  productId: string,
  init?: RequestInit
): Promise<PublicPriceProductDetail | null> {
  const normalizedId = productId.trim();
  if (!normalizedId) return null;

  const url = publicApiUrl(`${PRICE_PRODUCTS_PATH}/${encodeURIComponent(normalizedId)}`);

  const requestInit: RequestInit = {
    headers: { Accept: 'application/json' },
    ...init,
  };
  if (!requestInit.cache && !requestInit.next) {
    requestInit.next = {
      revalidate: PUBLIC_PRICES_REVALIDATE_SECONDS,
      tags: ['public-prices-grouped', `public-price-detail:${normalizedId}`],
    };
  }

  try {
    const response = await fetch(url, requestInit);
    const raw = await readPriceApiJson(response);

    if (!response.ok) {
      if (response.status === 404) {
        const payload = await fetchGroupedPriceProductsPayload({}, init, 'detail-fallback');
        const fromList = extractPublicPriceProductDetailFromPayload(normalizedId, payload);
        if (fromList) return fromList;
      }
      return null;
    }

    const data = unwrapPriceApiData(raw);
    if (!data) return null;

    return mapPriceDetailFromApi(data);
  } catch {
    return null;
  }
}

export async function fetchPublicPriceProductTrend(
  productId: string,
  period: PublicPriceTrendPeriod,
  init?: RequestInit
): Promise<PublicPriceProductTrend | null> {
  const normalizedId = productId.trim();
  if (!normalizedId) return null;

  const params = new URLSearchParams({ period });
  const url = publicApiUrl(
    `${PRICE_PRODUCTS_PATH}/${encodeURIComponent(normalizedId)}/trend`,
    params
  );

  const requestInit: RequestInit = {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    ...init,
  };

  try {
    const response = await fetch(url, requestInit);
    const raw = await readPriceApiJson(response);

    if (!response.ok) return null;

    const data = unwrapPriceApiData(raw);
    if (!data) return null;

    return mapPriceTrendFromApi(data);
  } catch {
    return null;
  }
}
