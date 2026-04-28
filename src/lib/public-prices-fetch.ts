import { config } from '@/config';

export const PUBLIC_PRICES_REVALIDATE_SECONDS = 180;

type PriceType = 'any' | 'wholesale' | 'retail';

interface ProductPayload {
  _id?: string;
  name?: string;
  slug?: string;
  prices?: PricePayload[];
  updatedAt?: string;
  createdAt?: string;
}

interface PricePayload {
  _id?: string;
  product_id?: string;
  wholesale_price?: number;
  retail_price?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface GroupedResponseItem {
  categoryName?: string;
  categoryId?: string;
  data?: ProductPayload[];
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
  return {
    min: Math.min(...normalized),
    max: Math.max(...normalized),
  };
}

function mapCategory(payload: GroupedResponseItem, index: number): PublicPriceCategoryTable {
  const products = Array.isArray(payload.data) ? payload.data : [];
  const timestamps = products
    .flatMap((product) =>
      Array.isArray(product.prices)
        ? product.prices.map((row) => row.updatedAt || row.createdAt)
        : []
    )
    .filter((value): value is string => Boolean(value));

  return {
    categoryId: payload.categoryId || `category-${index}`,
    categoryName: payload.categoryName || `دسته ${index + 1}`,
    inquiryAt: timestamps.length ? (timestamps.sort().at(-1) ?? null) : null,
    rows: products.map((product, rowIndex) => {
      const prices = Array.isArray(product.prices) ? product.prices : [];
      const wholesaleRange = computeRange(
        prices.map((item) => toNumberOrNull(item.wholesale_price))
      );
      const retailRange = computeRange(prices.map((item) => toNumberOrNull(item.retail_price)));
      return {
        key: product._id || product.slug || `${product.name ?? 'product'}-${rowIndex}`,
        productName: product.name?.trim() || `محصول ${rowIndex + 1}`,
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

export async function fetchPublicPrices(
  query: PublicPricesQuery
): Promise<PublicPriceCategoryTable[]> {
  const queryString = toQueryString(query);
  const base = config.api.baseUrl.replace(/\/$/, '').replace(/\/api$/, '');
  const endpoint = `${base}/api/price/products`;
  const url = queryString ? `${endpoint}?${queryString}` : endpoint;

  try {
    console.log('[price-request] GET', url);
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: {
        revalidate: PUBLIC_PRICES_REVALIDATE_SECONDS,
        tags: ['public-prices-grouped'],
      },
    });

    if (!response.ok) return [];

    const raw: unknown = await response.json();
    console.log('[price-response] GET', url, raw);
    const root = asRecord(raw);
    const payload = Array.isArray(raw)
      ? raw
      : Array.isArray(root.data)
        ? root.data
        : root.success && root.data && typeof root.data === 'object'
          ? ((asRecord(root.data).data as unknown[] | undefined) ?? [])
          : [];
    return payload.map((item, index) => mapCategory(item as GroupedResponseItem, index));
  } catch {
    return [];
  }
}
