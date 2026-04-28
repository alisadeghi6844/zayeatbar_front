export type BlogCatalogSort = 'NEWEST' | 'OLDEST';

export type BlogCatalogQuery = {
  page: number;
  limit: number;
  title?: string;
  categoryId?: string;
  categoryName?: string;
  excludeId?: string;
  relatedCategoryId?: string;
  relatedTags?: string[];
  sort: BlogCatalogSort;
};

function one(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

function toPosInt(v: string | undefined, fallback: number): number {
  const n = Number.parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function parseBlogCatalogQuery(
  raw: Record<string, string | string[] | undefined>
): BlogCatalogQuery {
  const page = toPosInt(one(raw.page), 1);
  const limit = toPosInt(one(raw.limit), 10);
  const title = one(raw.title)?.trim() || undefined;
  const categoryId = one(raw.categoryId)?.trim() || undefined;
  const categoryName = one(raw.categoryName)?.trim() || undefined;
  const excludeId = one(raw.excludeId)?.trim() || undefined;
  const relatedCategoryId = one(raw.relatedCategoryId)?.trim() || undefined;
  const relatedTagsRaw = one(raw.relatedTags)?.trim() || '';
  const relatedTags = relatedTagsRaw
    ? relatedTagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : undefined;
  const sortRaw = one(raw.sort)?.trim().toUpperCase();
  const sort: BlogCatalogSort = sortRaw === 'OLDEST' ? 'OLDEST' : 'NEWEST';

  return {
    page,
    limit,
    title,
    categoryId,
    categoryName,
    excludeId,
    relatedCategoryId,
    relatedTags,
    sort,
  };
}

export function blogCatalogQueryToApiParams(query: BlogCatalogQuery): URLSearchParams {
  const params = new URLSearchParams();
  params.set('page', String(query.page));
  params.set('limit', String(query.limit));

  // فیلترها باید دقیقاً به API بک‌اند ارسال شوند.
  if (query.title) params.set('title', query.title);
  if (query.excludeId) params.set('excludeId', query.excludeId);
  if (query.relatedCategoryId) params.set('relatedCategoryId', query.relatedCategoryId);
  if (query.relatedTags?.length) params.set('relatedTags', query.relatedTags.join(','));

  // انتخاب دسته از UI → relatedCategoryId
  if (query.categoryId) params.set('relatedCategoryId', query.categoryId);

  params.set('sortBy', 'publishedAt');
  params.set('sortOrder', query.sort === 'OLDEST' ? 'asc' : 'desc');
  return params;
}

export function mergeBlogCatalogQuery(
  current: BlogCatalogQuery,
  patch: Partial<BlogCatalogQuery>
): BlogCatalogQuery {
  return {
    ...current,
    ...patch,
    page: patch.page ?? current.page,
    limit: patch.limit ?? current.limit,
  };
}

export function blogCatalogFilterHref(
  query: BlogCatalogQuery,
  patch: Partial<BlogCatalogQuery>
): string {
  const next = mergeBlogCatalogQuery(query, patch);
  const params = new URLSearchParams();
  params.set('page', String(next.page));
  params.set('limit', String(next.limit));
  if (next.title) params.set('title', next.title);
  if (next.categoryId) params.set('categoryId', next.categoryId);
  if (next.categoryName) params.set('categoryName', next.categoryName);
  if (next.excludeId) params.set('excludeId', next.excludeId);
  if (next.relatedCategoryId) params.set('relatedCategoryId', next.relatedCategoryId);
  if (next.relatedTags?.length) params.set('relatedTags', next.relatedTags.join(','));
  params.set('sort', next.sort);
  return `/blog?${params.toString()}`;
}

export function blogCatalogQueryStableKey(query: BlogCatalogQuery): string {
  return JSON.stringify({
    ...query,
    relatedTags: query.relatedTags ?? [],
  });
}
