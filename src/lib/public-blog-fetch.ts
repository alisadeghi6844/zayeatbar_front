import { config } from '@/config';

export interface PublicBlogCategory {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  parentId?: string | null;
}

export interface PublicBlogCoverImageFile {
  id: string;
  publicPath: string;
}

export interface PublicBlogAuthorAvatarFile {
  id: string;
  publicPath: string;
}

export interface PublicBlogAuthorAdmin {
  id: string;
  firstName: string | null;
  lastName: string | null;
  avatarFileId: string | null;
  avatarFile?: PublicBlogAuthorAvatarFile | null;
}

/**
 * شکل جدید نویسنده در API عمومی (طبق بک‌اند جدید):
 * `author: { firstName, lastName, avatarPath }`
 */
export interface PublicBlogAuthor {
  id: string;
  firstName: string | null;
  lastName: string | null;
  avatarPath: string | null;
}

export interface PublicBlogPost {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string;
  excerpt: string | null;
  publishedAt: string | null;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoTags: string[];
  category: PublicBlogCategory | null;
  coverImageFile: PublicBlogCoverImageFile | null;
  authorAdminId?: string | null;
  authorAdmin?: PublicBlogAuthorAdmin | null;
  author?: PublicBlogAuthor | null;
  content?: string | null;
}

export interface PublicBlogPostsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PublicBlogCategoriesMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const PUBLIC_BLOG_POSTS_REVALIDATE_SECONDS = 300;
export const PUBLIC_BLOG_POST_DETAIL_REVALIDATE_SECONDS = 300;

function emptyMeta(limit: number): PublicBlogPostsMeta {
  return {
    page: 1,
    limit,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  };
}

function emptyCategoriesMeta(limit: number): PublicBlogCategoriesMeta {
  return {
    page: 1,
    limit,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  };
}

function normalizeMeta(meta: unknown, limit: number): PublicBlogPostsMeta {
  if (!meta || typeof meta !== 'object') return emptyMeta(limit);
  const raw = meta as Partial<PublicBlogPostsMeta>;
  return {
    page: typeof raw.page === 'number' && raw.page > 0 ? raw.page : 1,
    limit: typeof raw.limit === 'number' && raw.limit > 0 ? raw.limit : limit,
    total: typeof raw.total === 'number' && raw.total >= 0 ? raw.total : 0,
    totalPages: typeof raw.totalPages === 'number' && raw.totalPages >= 0 ? raw.totalPages : 0,
    hasNext: Boolean(raw.hasNext),
    hasPrev: Boolean(raw.hasPrev),
  };
}

function normalizeCategoriesMeta(meta: unknown, limit: number): PublicBlogCategoriesMeta {
  if (!meta || typeof meta !== 'object') return emptyCategoriesMeta(limit);
  const raw = meta as Partial<PublicBlogCategoriesMeta>;
  return {
    page: typeof raw.page === 'number' && raw.page > 0 ? raw.page : 1,
    limit: typeof raw.limit === 'number' && raw.limit > 0 ? raw.limit : limit,
    total: typeof raw.total === 'number' && raw.total >= 0 ? raw.total : 0,
    totalPages: typeof raw.totalPages === 'number' && raw.totalPages >= 0 ? raw.totalPages : 0,
    hasNext: Boolean(raw.hasNext),
    hasPrev: Boolean(raw.hasPrev),
  };
}

function parsePostsArray(data: unknown): PublicBlogPost[] {
  if (!Array.isArray(data)) return [];
  return data as PublicBlogPost[];
}

function parsePostObject(data: unknown): PublicBlogPost | null {
  if (!data || typeof data !== 'object') return null;
  return data as PublicBlogPost;
}

function normalizeFallbackLimit(limitRaw: string | null | undefined, fallback = 10): number {
  const parsed = Number.parseInt(limitRaw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function unwrapPublicBlogPostsResponse(
  raw: unknown,
  fallbackLimit: number
): { posts: PublicBlogPost[]; meta: PublicBlogPostsMeta } {
  if (!raw || typeof raw !== 'object') return { posts: [], meta: emptyMeta(fallbackLimit) };

  const asWrapped = raw as { success?: unknown; data?: unknown };
  const wrappedPayload = asWrapped.data as { data?: unknown; meta?: unknown } | undefined;

  // Standard wrapped response: { success, data: { data: [], meta: {} } }
  if (wrappedPayload && typeof wrappedPayload === 'object') {
    return {
      posts: parsePostsArray(wrappedPayload.data),
      meta: normalizeMeta(wrappedPayload.meta, fallbackLimit),
    };
  }

  // Fallback shape: { data: [], meta: {} }
  const asDirect = raw as { data?: unknown; meta?: unknown };
  return {
    posts: parsePostsArray(asDirect.data),
    meta: normalizeMeta(asDirect.meta, fallbackLimit),
  };
}

function normalizeBlogPost(data: unknown): PublicBlogPost | null {
  const post = parsePostObject(data);
  if (!post) return null;
  return {
    ...post,
    seoTags: Array.isArray(post.seoTags) ? post.seoTags.filter(Boolean) : [],
  };
}

export function unwrapPublicBlogPostDetailResponse(raw: unknown): PublicBlogPost | null {
  if (!raw || typeof raw !== 'object') return null;
  const asWrapped = raw as { success?: unknown; data?: unknown };
  const payload = asWrapped.data ?? raw;
  if (!payload || typeof payload !== 'object') return null;

  const asPaginated = payload as { data?: unknown };
  if (asPaginated.data !== undefined) {
    if (Array.isArray(asPaginated.data)) {
      return normalizeBlogPost(asPaginated.data[0]);
    }
    return normalizeBlogPost(asPaginated.data);
  }

  return normalizeBlogPost(payload);
}

export function publicApiBaseUrl(): string {
  return config.api.baseUrl.trim().replace(/\/$/, '');
}

export function backendOrigin(): string {
  const raw = publicApiBaseUrl();
  return raw.replace(/\/api\/?$/i, '');
}

export function toAbsolutePublicPath(path: string | null | undefined): string | null {
  const normalized = String(path ?? '').trim();
  if (!normalized) return null;
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) return normalized;
  const prefixed = normalized.startsWith('/') ? normalized : `/${normalized}`;
  return `${backendOrigin()}${prefixed}`;
}

export async function fetchPublicBlogPosts(
  apiQuery: URLSearchParams,
  init?: RequestInit
): Promise<{ posts: PublicBlogPost[]; meta: PublicBlogPostsMeta }> {
  const fallbackLimit = normalizeFallbackLimit(apiQuery.get('limit'), 10);
  const base = config.api.baseUrl.replace(/\/$/, '');
  const url = `${base}/client/blog/posts?${apiQuery.toString()}`;

  try {
    const requestInit: RequestInit = {
      headers: { Accept: 'application/json' },
      ...(init ?? {}),
    };
    if (!requestInit.cache && !requestInit.next) {
      requestInit.cache = 'no-store';
    }

    const response = await fetch(url, requestInit);

    const rawText = await response.text();

    if (!response.ok) return { posts: [], meta: emptyMeta(fallbackLimit) };

    let raw: unknown;
    try {
      raw = JSON.parse(rawText) as unknown;
    } catch {
      return { posts: [], meta: emptyMeta(fallbackLimit) };
    }
    const { posts, meta } = unwrapPublicBlogPostsResponse(raw, fallbackLimit);

    return {
      posts,
      meta,
    };
  } catch {
    return { posts: [], meta: emptyMeta(fallbackLimit) };
  }
}

export async function fetchPublicBlogPostByIdCached(id: string): Promise<PublicBlogPost | null> {
  const base = config.api.baseUrl.replace(/\/$/, '');
  const safeId = encodeURIComponent(id);
  const url = `${base}/client/blog/posts/${safeId}`;
  const shouldLog = process.env.NODE_ENV !== 'production';

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: {
        revalidate: PUBLIC_BLOG_POST_DETAIL_REVALIDATE_SECONDS,
        tags: ['blog-post-detail', `blog-post-detail:${id}`],
      },
    });
    const rawText = await response.text();

    if (shouldLog) {
      // eslint-disable-next-line no-console
      console.log('[Blog][Detail] response', {
        id,
        url,
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
      });
      // eslint-disable-next-line no-console
      console.log('[Blog][Detail] raw-backend-response', { id, url, body: rawText });
    }

    if (!response.ok) return null;
    let raw: unknown;
    try {
      raw = JSON.parse(rawText) as unknown;
    } catch {
      return null;
    }
    const detail = unwrapPublicBlogPostDetailResponse(raw);
    if (shouldLog) {
      // eslint-disable-next-line no-console
      console.log('[Blog][Detail] parsed', detail);
    }
    return detail;
  } catch {
    return null;
  }
}

export async function fetchPublicBlogRelatedPosts(
  id: string,
  apiQuery?: URLSearchParams,
  init?: RequestInit
): Promise<{ posts: PublicBlogPost[]; meta: PublicBlogPostsMeta }> {
  const fallbackLimit = normalizeFallbackLimit(apiQuery?.get('limit'), 4);
  const base = config.api.baseUrl.replace(/\/$/, '');
  const safeId = encodeURIComponent(id);
  const query = apiQuery?.toString().trim() ? `?${apiQuery.toString()}` : '';
  const url = `${base}/client/blog/posts/${safeId}/related${query}`;

  try {
    const requestInit: RequestInit = {
      headers: { Accept: 'application/json' },
      ...(init ?? {}),
    };
    if (!requestInit.cache && !requestInit.next) {
      requestInit.cache = 'no-store';
    }
    const response = await fetch(url, requestInit);
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.log('[Blog][Related] response', {
        id,
        url,
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
      });
    }

    const rawText = await response.text();
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.log('[Blog][Related] raw-backend-response', { id, url, body: rawText });
    }

    if (!response.ok) return { posts: [], meta: emptyMeta(fallbackLimit) };

    let raw: unknown;
    try {
      raw = JSON.parse(rawText) as unknown;
    } catch {
      return { posts: [], meta: emptyMeta(fallbackLimit) };
    }
    const parsed = unwrapPublicBlogPostsResponse(raw, fallbackLimit);
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.log('[Blog][Related] parsed-array', parsed.posts);
    }
    return parsed;
  } catch {
    return { posts: [], meta: emptyMeta(fallbackLimit) };
  }
}

export async function fetchPublicBlogCategories(
  apiQuery?: URLSearchParams,
  init?: RequestInit
): Promise<{ categories: PublicBlogCategory[]; meta: PublicBlogCategoriesMeta }> {
  const fallbackLimit = normalizeFallbackLimit(apiQuery?.get('limit'), 20);
  const base = config.api.baseUrl.replace(/\/$/, '');
  const query = apiQuery?.toString().trim() ? `?${apiQuery.toString()}` : '';
  const url = `${base}/client/blog/categories${query}`;

  try {
    const requestInit: RequestInit = {
      headers: { Accept: 'application/json' },
      ...(init ?? {}),
    };
    if (!requestInit.cache && !requestInit.next) {
      requestInit.cache = 'no-store';
    }
    const response = await fetch(url, requestInit);
    if (!response.ok) return { categories: [], meta: emptyCategoriesMeta(fallbackLimit) };
    const raw: unknown = await response.json();
    if (!raw || typeof raw !== 'object')
      return { categories: [], meta: emptyCategoriesMeta(fallbackLimit) };

    const wrapped = raw as { data?: unknown };
    const payload = wrapped.data as { data?: unknown; meta?: unknown } | undefined;
    const categories = Array.isArray(payload?.data) ? (payload?.data as PublicBlogCategory[]) : [];
    const meta = normalizeCategoriesMeta(payload?.meta, fallbackLimit);
    return { categories, meta };
  } catch {
    return { categories: [], meta: emptyCategoriesMeta(fallbackLimit) };
  }
}
