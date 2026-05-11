import { config } from '@/config';

export const PUBLIC_PRICES_REVALIDATE_SECONDS = 180;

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
  if (normalized.includes('فلزی')) return 0;
  if (normalized.includes('غیرفلزی') || (normalized.includes('غیر') && normalized.includes('فلزی')))
    return 1;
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

      const productId = product?.id ?? first?.product_id ?? product?.slug;
      const productName = product?.name?.trim() || `محصول ${rowIndex + 1}`;

      return {
        key: productId ? String(productId) : `${productName}-${rowIndex}`,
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
    const payload: unknown[] = Array.isArray(raw)
      ? raw
      : Array.isArray(root.data)
        ? (root.data as unknown[])
        : [];

    const mapped = payload.map((item, index) => mapCategory(item as GroupedResponseItem, index));
    return mapped.sort((a, b) => {
      const priorityDiff =
        categorySortPriority(a.categoryName) - categorySortPriority(b.categoryName);
      if (priorityDiff !== 0) return priorityDiff;
      return a.categoryName.localeCompare(b.categoryName, 'fa');
    });
  } catch {
    return [];
  }
}
