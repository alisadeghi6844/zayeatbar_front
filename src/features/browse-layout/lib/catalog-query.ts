import {
  type ListingPriceType,
  type ListingPriceUnit,
  ListingQuantityUnit,
  type ListingType,
} from '@/types';

/** مرتب‌سازی لیست آگهی — هم‌نام با `GET /listings?sort=` بک‌اند */
export type CatalogListingSort = 'NEWEST' | 'OLDEST' | 'PRICE_DESC' | 'PRICE_ASC';

export const CATALOG_LISTING_SORT_OPTIONS: Array<{ value: CatalogListingSort; label: string }> = [
  { value: 'NEWEST', label: 'جدیدترین' },
  { value: 'OLDEST', label: 'قدیمی‌ترین' },
  { value: 'PRICE_DESC', label: 'گران‌ترین' },
  { value: 'PRICE_ASC', label: 'ارزان‌ترین' },
];

export function parseCatalogListingSort(raw: string | undefined): CatalogListingSort {
  const v = raw?.trim().toUpperCase();
  if (v === 'NEWEST' || v === 'OLDEST' || v === 'PRICE_DESC' || v === 'PRICE_ASC') return v;
  return 'NEWEST';
}

export function catalogListingSortLabelFa(sort: CatalogListingSort): string {
  return CATALOG_LISTING_SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort;
}

/** پارامترهای نرمال‌شدهٔ کاتالوگ (از searchParams صفحه) */
export type CatalogQuery = {
  type?: ListingType;
  priceType?: ListingPriceType;
  categoryId?: string;
  /** برچسب نمایشی دسته (فقط URL؛ به API ارسال نمی‌شود) */
  categoryName?: string;
  province?: string;
  /** نام استان مطابق API مکان (فقط URL) */
  provinceName?: string;
  city?: string;
  /** نام شهر (فقط URL) */
  cityName?: string;
  title?: string;
  unit?: ListingQuantityUnit;
  priceUnit?: ListingPriceUnit;
  currency?: string;
  isFeatured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  /** متن جستجوی پیشرفته */
  search?: string;
  /** حداقل درصد تطابق برای نمایش (۰-۱۰۰) */
  minMatchPercent?: number;
  /** مالک آگهی در کاتالوگ (مثلاً لینک از پروفایل کاربر) */
  ownerId?: string;
  sort: CatalogListingSort;
  page: number;
  limit: number;
};

const DEFAULT_LIMIT = 18;

function first(
  raw: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const v = raw[key];
  if (v === undefined) return undefined;
  const s = Array.isArray(v) ? v[0] : v;
  const t = s?.trim();
  return t === '' || t === undefined ? undefined : t;
}

function parseBool(v: string | undefined): boolean | undefined {
  if (v === undefined) return undefined;
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return undefined;
}

function parsePositiveInt(v: string | undefined, fallback: number): number {
  if (v === undefined) return fallback;
  const n = Number.parseInt(v, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return n;
}

function parseOptionalPositiveNumber(v: string | undefined): number | undefined {
  if (v === undefined) return undefined;
  const t = v.trim();
  if (t === '') return undefined;
  const n = Number.parseFloat(t);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return n;
}

export function parseCatalogQuery(
  raw: Record<string, string | string[] | undefined>
): CatalogQuery {
  const typeRaw = first(raw, 'type');
  const type: ListingType | undefined =
    typeRaw === 'BUY' || typeRaw === 'SELL' ? typeRaw : undefined;

  const priceTypeRaw = first(raw, 'priceType');
  const priceType: ListingPriceType | undefined =
    priceTypeRaw === 'FIXED' || priceTypeRaw === 'NEGOTIABLE' || priceTypeRaw === 'BARTER'
      ? priceTypeRaw
      : undefined;

  const unitRaw = first(raw, 'unit');
  const unit: ListingQuantityUnit | undefined =
    unitRaw === 'TON'
      ? ListingQuantityUnit.TON
      : unitRaw === 'KILOGRAM'
        ? ListingQuantityUnit.KILOGRAM
        : unitRaw === 'NUMBER'
          ? ListingQuantityUnit.NUMBER
          : undefined;

  const priceUnitRaw = first(raw, 'priceUnit');
  const priceUnit: ListingPriceUnit | undefined =
    priceUnitRaw === 'TOMAN_PER_KILOGRAM' ||
    priceUnitRaw === 'TOMAN_PER_TON' ||
    priceUnitRaw === 'DOLLAR_PER_TON' ||
    priceUnitRaw === 'EURO_PER_TON' ||
    priceUnitRaw === 'TOMAN_PER_NUMBER' ||
    priceUnitRaw === 'DOLLAR_PER_NUMBER' ||
    priceUnitRaw === 'EURO_PER_NUMBER'
      ? priceUnitRaw
      : undefined;

  let limit = parsePositiveInt(first(raw, 'limit'), DEFAULT_LIMIT);
  limit = Math.min(100, Math.max(1, limit));

  const page = parsePositiveInt(first(raw, 'page'), 1);

  const isFeatured = parseBool(first(raw, 'isFeatured'));

  const minPrice = parseOptionalPositiveNumber(first(raw, 'minPrice'));
  const maxPrice = parseOptionalPositiveNumber(first(raw, 'maxPrice'));

  const categoryId = first(raw, 'categoryId');
  let categoryName = first(raw, 'categoryName');
  if (!categoryId) categoryName = undefined;

  const province = first(raw, 'province');
  let provinceName = first(raw, 'provinceName');
  let city = first(raw, 'city');
  let cityName = first(raw, 'cityName');
  if (!province) {
    provinceName = undefined;
    city = undefined;
    cityName = undefined;
  } else if (!city) {
    cityName = undefined;
  }

  const sort = parseCatalogListingSort(first(raw, 'sort'));

  const search = first(raw, 'search');
  const minMatchPercent = parseOptionalPositiveNumber(first(raw, 'minMatchPercent'));
  const ownerId = first(raw, 'ownerId');

  return {
    type,
    priceType,
    categoryId,
    categoryName,
    province,
    provinceName,
    city,
    cityName,
    title: first(raw, 'title'),
    unit,
    priceUnit,
    currency: first(raw, 'currency'),
    isFeatured,
    minPrice,
    maxPrice,
    search,
    minMatchPercent,
    ownerId,
    sort,
    page,
    limit,
  };
}

/** پارامترهای درخواست به API (فقط مقادیر تعریف‌شده) */
export function catalogQueryToApiParams(query: CatalogQuery): URLSearchParams {
  const p = new URLSearchParams();
  if (query.type) p.set('type', query.type);
  if (query.priceType) p.set('priceType', query.priceType);
  if (query.categoryId) p.set('categoryId', query.categoryId);
  if (query.province) p.set('province', query.province);
  if (query.city) p.set('city', query.city);
  if (query.title) p.set('title', query.title);
  if (query.unit) p.set('unit', query.unit);
  if (query.priceUnit) p.set('priceUnit', query.priceUnit);
  if (query.currency) p.set('currency', query.currency);
  if (query.isFeatured === true) p.set('isFeatured', 'true');
  if (query.isFeatured === false) p.set('isFeatured', 'false');
  if (query.minPrice != null) p.set('minPrice', String(Math.floor(query.minPrice)));
  if (query.maxPrice != null) p.set('maxPrice', String(Math.floor(query.maxPrice)));
  if (query.search) p.set('search', query.search);
  if (query.minMatchPercent != null) p.set('minMatchPercent', String(query.minMatchPercent));
  if (query.ownerId) p.set('ownerId', query.ownerId);
  p.set('sort', query.sort);
  p.set('page', String(query.page));
  p.set('limit', String(query.limit));
  return p;
}

/** پارامترهای کامل URL کاتالوگ = فیلتر API + برچسب‌های فقط-نمایشی */
export function catalogQueryToBrowserParams(query: CatalogQuery): URLSearchParams {
  const p = catalogQueryToApiParams(query);
  if (query.sort === 'NEWEST') p.delete('sort');
  const addLabel = (key: string, v: string | undefined) => {
    const t = v?.trim();
    if (t) p.set(key, t);
  };
  addLabel('categoryName', query.categoryName);
  addLabel('provinceName', query.provinceName);
  addLabel('cityName', query.cityName);
  return p;
}

/** برای canonical و متادیتا — بدون page/limit اگر صفحهٔ اول و limit پیش‌فرض */
export function catalogQuerySignature(query: CatalogQuery): string {
  const p = catalogQueryToApiParams({
    ...query,
    page: query.page === 1 ? 1 : query.page,
    limit: query.limit === DEFAULT_LIMIT ? DEFAULT_LIMIT : query.limit,
  });
  if (query.page === 1) p.delete('page');
  if (query.limit === DEFAULT_LIMIT) p.delete('limit');
  if (query.sort === 'NEWEST') p.delete('sort');
  const s = p.toString();
  return s;
}

/** ادغام پارامها؛ برای حذف یک فیلتر مقدار `undefined` بفرستید. */
export function mergeCatalogQuery(base: CatalogQuery, patch: Partial<CatalogQuery>): CatalogQuery {
  const next: CatalogQuery = { ...base };

  const assign = <K extends keyof CatalogQuery>(key: K, v: CatalogQuery[K] | undefined) => {
    if (!(key in patch)) return;
    if (v === undefined) {
      delete (next as Record<string, unknown>)[key as string];
      return;
    }
    (next as Record<string, unknown>)[key as string] = v;
  };

  assign('type', patch.type);
  assign('priceType', patch.priceType);
  assign('categoryId', patch.categoryId);
  assign('categoryName', patch.categoryName);
  assign('province', patch.province);
  assign('provinceName', patch.provinceName);
  assign('city', patch.city);
  assign('cityName', patch.cityName);
  assign('title', patch.title);
  assign('unit', patch.unit);
  assign('priceUnit', patch.priceUnit);
  assign('currency', patch.currency);
  assign('isFeatured', patch.isFeatured);
  assign('minPrice', patch.minPrice);
  assign('maxPrice', patch.maxPrice);
  assign('search', patch.search);
  assign('minMatchPercent', patch.minMatchPercent);
  assign('ownerId', patch.ownerId);
  assign('sort', patch.sort);

  if (patch.page != null) next.page = patch.page;
  if (patch.limit != null) next.limit = Math.min(100, Math.max(1, patch.limit));

  if (
    'categoryId' in patch &&
    patch.categoryId !== undefined &&
    patch.categoryId !== base.categoryId &&
    !('categoryName' in patch)
  ) {
    next.categoryName = undefined;
  }
  if (
    'province' in patch &&
    patch.province !== undefined &&
    patch.province !== base.province &&
    !('provinceName' in patch)
  ) {
    next.provinceName = undefined;
  }
  if (
    'city' in patch &&
    patch.city !== undefined &&
    patch.city !== base.city &&
    !('cityName' in patch)
  ) {
    next.cityName = undefined;
  }

  syncCatalogQueryLabelFields(next);
  if (next.sort == null) next.sort = 'NEWEST';
  return next;
}

/** هم‌راستا کردن برچسب‌ها با آیدی‌ها بعد از merge */
function syncCatalogQueryLabelFields(next: CatalogQuery): void {
  if (!next.categoryId) {
    next.categoryName = undefined;
  }
  if (!next.province) {
    next.provinceName = undefined;
    next.city = undefined;
    next.cityName = undefined;
  } else if (!next.city) {
    next.cityName = undefined;
  }
}

/** لینک‌های داخل اپ و نشانی کامل با برچسب‌های نمایشی */
export function catalogPathWithQuery(path: string, query: CatalogQuery): string {
  const p = catalogQueryToBrowserParams(query);
  const s = p.toString();
  return s ? `${path}?${s}` : path;
}

/** canonical / ساختار داده: بدون پارامترهای فقط-نمایشی و بدون مقادیر پیش‌فرض */
export function catalogPathWithCanonicalQuery(path: string, query: CatalogQuery): string {
  const p = catalogQueryToApiParams(query);
  if (query.page === 1) p.delete('page');
  if (query.limit === DEFAULT_LIMIT) p.delete('limit');
  if (query.sort === 'NEWEST') p.delete('sort');
  const s = p.toString();
  return s ? `${path}?${s}` : path;
}

/** برای اسکرول بی‌نهایت: همیشه صفحهٔ ۱ در URL/SSR؛ صفحه بعد سمت کلاینت. */
export function normalizeCatalogQueryForInfiniteScroll(q: CatalogQuery): CatalogQuery {
  return { ...q, page: 1 };
}

/** کلید پایدار برای react-query (بدون page) */
export function catalogQueryStableKey(q: CatalogQuery): string {
  const p = catalogQueryToApiParams({ ...q, page: 1 });
  p.delete('page');
  const keys = [...p.keys()].sort();
  const parts = keys.map((k) => `${k}=${p.get(k) ?? ''}`);
  return parts.join('&');
}
