import { config } from '@/config';

export type MarketUserSide = 'buyers' | 'sellers';

export type PublicMarketUser = {
  id: string;
  phone?: string;
  avatarPath?: string | null;
  avatar?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  province?: string | null;
  city?: string | null;
  /** نام نمایشی استان و شهر (اولویت نسبت به `province` / `city` در UI) */
  provinceName?: string | null;
  cityName?: string | null;
  userType?: 'INDIVIDUAL' | 'COMPANY' | string | null;
  companyName?: string | null;
  marketSide?: 'BUYER' | 'SELLER' | 'BOTH' | string | null;
  isVerified?: boolean;
  /** در صورت ارسال از API — فقط این سطح برچسب احراز روی کارت می‌گیرد */
  verificationLevel?:
    | 'LEVEL_1_LOGGED_IN'
    | 'LEVEL_2_PROFILE_COMPLETED'
    | 'LEVEL_3_DOCUMENTS_UPLOADED'
    | string
    | null;
  createdAt?: string;
};

/** آیتم `businessCategoryIds` در پاسخ `GET /users/:id/public` */
export type PublicBusinessCategoryRef = {
  id: string;
  name: string;
};

/**
 * پروفایل عمومی — `GET /users/:id/public`
 * تماس فقط با Bearer؛ بدون مهمان بدون `phone`. ایمیل در این API نیست.
 */
export type PublicMarketUserProfile = PublicMarketUser & {
  /** توضیحات عمومی کاربر (`GET /users/:id/public`) */
  description?: string | null;
  /** قدیمی؛ اگر API فقط `bio` بدهد */
  bio?: string | null;
  /** رزرو؛ این اندپوینت ایمیل نمی‌دهد */
  email?: string | null;
  businessTags?: string[] | null;
  /** دستهٔ والد فعالیت از API عمومی */
  businessCategoryIds?: PublicBusinessCategoryRef[] | null;
  companyNationalId?: string | null;
  /** سمت در شرکت؛ معمولاً با `userType === 'COMPANY'` */
  role?: string | null;
  updatedAt?: string | null;
  lastLoginAt?: string | null;
  /** اگر بک‌اند جداگانه بفرستد؛ وگرنه از متای لیست آگهی استفاده می‌شود */
  activeListingsCount?: number | null;
};

export type PublicMarketUsersMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

type WrappedCollectionResponse = {
  success?: unknown;
  data?: {
    data?: unknown;
    meta?: unknown;
  };
};

function emptyMeta(limit: number): PublicMarketUsersMeta {
  return {
    page: 1,
    limit,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  };
}

function normalizeMeta(raw: unknown, fallbackLimit: number): PublicMarketUsersMeta {
  if (!raw || typeof raw !== 'object') return emptyMeta(fallbackLimit);
  const meta = raw as Partial<PublicMarketUsersMeta>;
  return {
    page: typeof meta.page === 'number' && meta.page > 0 ? meta.page : 1,
    limit: typeof meta.limit === 'number' && meta.limit > 0 ? meta.limit : fallbackLimit,
    total: typeof meta.total === 'number' && meta.total >= 0 ? meta.total : 0,
    totalPages: typeof meta.totalPages === 'number' && meta.totalPages >= 0 ? meta.totalPages : 0,
    hasNext: Boolean(meta.hasNext),
    hasPrev: Boolean(meta.hasPrev),
  };
}

function parseUsersList(raw: unknown): PublicMarketUser[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicMarketUser[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const id =
      typeof o.id === 'string' ? o.id.trim() : typeof o._id === 'string' ? o._id.trim() : '';
    if (!id) continue;
    out.push({ ...(o as PublicMarketUser), id });
  }
  return out;
}

/** فقط خارج از production — برای دیباگ پاسخ لیست خریداران/فروشندگان */
export function debugLogMarketUsersResponse(
  side: MarketUserSide,
  source: 'ssr-fetch' | 'client-axios',
  raw: unknown,
  parsed: { users: PublicMarketUser[]; meta: PublicMarketUsersMeta },
  extra?: { url?: string }
): void {
  if (process.env.NODE_ENV === 'production') return;
  console.log(`[MarketUsers][${side}][${source}]`, {
    ...extra,
    rawResponse: raw,
    parsed: { usersCount: parsed.users.length, meta: parsed.meta, users: parsed.users },
  });
}

export function unwrapPublicMarketUsersResponse(
  raw: unknown,
  fallbackLimit: number
): { users: PublicMarketUser[]; meta: PublicMarketUsersMeta } {
  if (!raw || typeof raw !== 'object') {
    return { users: [], meta: emptyMeta(fallbackLimit) };
  }

  const wrapped = raw as WrappedCollectionResponse;
  if (wrapped.data && typeof wrapped.data === 'object') {
    return {
      users: parseUsersList(wrapped.data.data),
      meta: normalizeMeta(wrapped.data.meta, fallbackLimit),
    };
  }

  const direct = raw as { data?: unknown; meta?: unknown };
  return {
    users: parseUsersList(direct.data),
    meta: normalizeMeta(direct.meta, fallbackLimit),
  };
}

function backendOrigin(): string {
  const base = config.api.baseUrl.trim().replace(/\/$/, '');
  return base.replace(/\/api\/?$/i, '');
}

export function toAbsoluteAvatarPath(path: string | null | undefined): string | null {
  const trimmed = String(path ?? '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${backendOrigin()}${normalized}`;
}

/** ISR پروفایل عمومی کاربر بازار (ثانیه) */
export const PUBLIC_MARKET_USER_PROFILE_REVALIDATE_SECONDS = 120;

function extractMarketUserProfilePayload(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object') return null;
  const root = raw as Record<string, unknown>;
  const directCandidate = (): Record<string, unknown> | null => {
    if (typeof root.id === 'string') return root;
    if (typeof root._id === 'string') return { ...root, id: root._id };
    return null;
  };

  const fromData = (): Record<string, unknown> | null => {
    const inner = root.data;
    if (!inner || typeof inner !== 'object') return null;
    const data = inner as Record<string, unknown>;
    if (typeof data.id === 'string') return data;
    if (typeof data._id === 'string') return { ...data, id: data._id };
    const nested = data.user;
    if (nested && typeof nested === 'object') {
      const nestedObj = nested as Record<string, unknown>;
      if (typeof nestedObj.id === 'string') {
        return nestedObj;
      }
      if (typeof nestedObj._id === 'string') {
        return { ...nestedObj, id: nestedObj._id };
      }
    }
    return null;
  };

  return directCandidate() ?? fromData();
}

function coalesceStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((x) => String(x).trim()).filter(Boolean);
}

/** `businessCategoryIds`: `[{ id, name }]` */
function parseBusinessCategoryIds(value: unknown): PublicBusinessCategoryRef[] | null {
  if (!Array.isArray(value)) return null;
  const out: PublicBusinessCategoryRef[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const id = typeof o.id === 'string' ? o.id.trim() : '';
    const name = typeof o.name === 'string' ? o.name.trim() : '';
    if (id && name) out.push({ id, name });
  }
  return out.length ? out : null;
}

export function parsePublicMarketUserProfileResponse(raw: unknown): PublicMarketUserProfile | null {
  const r = extractMarketUserProfilePayload(raw);
  if (!r || typeof r.id !== 'string' || !r.id.trim()) return null;

  const num = r.activeListingsCount;
  const activeCount =
    typeof num === 'number'
      ? num
      : typeof num === 'string' && num.trim()
        ? Number.parseInt(num, 10)
        : null;

  const businessCategoryIds = parseBusinessCategoryIds(r.businessCategoryIds);
  const legacyTagStrings = coalesceStrings(
    r.businessTags ?? r.businessCategoryNames ?? r.tags ?? r.categoryNames
  );
  const tagsFromCategories = businessCategoryIds?.map((c) => c.name).filter(Boolean) ?? [];
  const mergedTagStrings = tagsFromCategories.length > 0 ? tagsFromCategories : legacyTagStrings;

  const profile: PublicMarketUserProfile = {
    id: String(r.id).trim(),
    ...(typeof r.phone === 'string' ? { phone: r.phone } : {}),
    ...(typeof r.avatarPath === 'string' ? { avatarPath: r.avatarPath } : {}),
    ...(r.avatarPath === null ? { avatarPath: null } : {}),
    ...(typeof r.avatar === 'string' ? { avatar: r.avatar } : {}),
    ...(r.avatar === null ? { avatar: null } : {}),
    ...(typeof r.firstName === 'string'
      ? { firstName: r.firstName }
      : r.firstName === null
        ? { firstName: null }
        : {}),
    ...(typeof r.lastName === 'string'
      ? { lastName: r.lastName }
      : r.lastName === null
        ? { lastName: null }
        : {}),
    ...(typeof r.province === 'string' ? { province: r.province } : {}),
    ...(typeof r.city === 'string' ? { city: r.city } : {}),
    ...(typeof r.provinceName === 'string' ? { provinceName: r.provinceName } : {}),
    ...(typeof r.cityName === 'string' ? { cityName: r.cityName } : {}),
    ...(typeof r.userType === 'string' ? { userType: r.userType } : {}),
    ...(typeof r.companyName === 'string' ? { companyName: r.companyName } : {}),
    ...(r.companyName === null ? { companyName: null } : {}),
    ...(typeof r.marketSide === 'string' ? { marketSide: r.marketSide } : {}),
    ...(typeof r.isVerified === 'boolean' ? { isVerified: r.isVerified } : {}),
    ...(typeof r.verificationLevel === 'string' ? { verificationLevel: r.verificationLevel } : {}),
    ...(typeof r.createdAt === 'string' ? { createdAt: r.createdAt } : {}),
    ...(typeof r.updatedAt === 'string' ? { updatedAt: r.updatedAt } : {}),
    ...(r.updatedAt === null ? { updatedAt: null } : {}),
    ...(typeof r.lastLoginAt === 'string' ? { lastLoginAt: r.lastLoginAt } : {}),
    ...(r.lastLoginAt === null ? { lastLoginAt: null } : {}),
    ...(typeof r.companyNationalId === 'string'
      ? { companyNationalId: r.companyNationalId }
      : r.companyNationalId === null
        ? { companyNationalId: null }
        : {}),
    ...(typeof r.role === 'string' ? { role: r.role } : r.role === null ? { role: null } : {}),
    ...(typeof r.description === 'string'
      ? { description: r.description }
      : r.description === null
        ? { description: null }
        : {}),
    ...(typeof r.bio === 'string' ? { bio: r.bio } : { bio: null }),
    ...(typeof r.email === 'string' ? { email: r.email } : { email: null }),
    ...(businessCategoryIds ? { businessCategoryIds } : { businessCategoryIds: null }),
    ...(mergedTagStrings.length > 0 ? { businessTags: mergedTagStrings } : { businessTags: null }),
    activeListingsCount: activeCount !== null && Number.isFinite(activeCount) ? activeCount : null,
  };

  return profile;
}

/** پاسخ SSR بدون Bearer: هم‌سو با API عمومی بدون افشای `phone`. */
export function scrubMarketProfileForPublicCache(
  profile: PublicMarketUserProfile
): PublicMarketUserProfile {
  return { ...profile, phone: undefined };
}

export function debugLogMarketUserProfileResponse(
  id: string,
  source: 'ssr-fetch' | 'client-axios',
  raw: unknown,
  parsed: PublicMarketUserProfile | null,
  extra?: { url?: string }
): void {
  if (process.env.NODE_ENV === 'production') return;
  console.log(`[MarketUserProfile][${id}][${source}]`, {
    ...extra,
    rawResponse: raw,
    parsed,
  });
}

/**
 * جزئیات پروفایل عمومی با کش دادهٔ Next — بدون `Authorization`;
 * برای کاربر لاگین تماس با `UserCatalogService.getPublicProfile` در کلاینت گرفته شود.
 */
export async function fetchPublicMarketUserProfileCached(
  id: string
): Promise<PublicMarketUserProfile | null> {
  const base = config.api.baseUrl.replace(/\/$/, '');
  const safeId = encodeURIComponent(id);
  const url = `${base}/users/${safeId}/public`;
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: {
        revalidate: PUBLIC_MARKET_USER_PROFILE_REVALIDATE_SECONDS,
        tags: ['market-user-profile', `market-user-profile:${safeId}`],
      },
    });
    if (!response.ok) return null;
    const raw: unknown = await response.json();
    const parsed = parsePublicMarketUserProfileResponse(raw);
    debugLogMarketUserProfileResponse(id, 'ssr-fetch', raw, parsed, { url });
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchPublicMarketUsers(
  side: MarketUserSide,
  apiQuery: URLSearchParams,
  init?: RequestInit,
  accessToken?: string | null
): Promise<{ users: PublicMarketUser[]; meta: PublicMarketUsersMeta }> {
  const fallbackLimit = Number.parseInt(apiQuery.get('limit') ?? '', 10) || 10;
  const base = config.api.baseUrl.replace(/\/$/, '');
  const endpoint = side === 'buyers' ? '/users/buyers' : '/users/sellers';
  const url = `${base}${endpoint}?${apiQuery.toString()}`;

  try {
    const headers = new Headers(init?.headers ?? undefined);
    headers.set('Accept', 'application/json');
    if (accessToken?.trim()) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    const requestInit: RequestInit = {
      ...(init ?? {}),
      headers,
    };

    if (!requestInit.cache && !requestInit.next) {
      requestInit.cache = 'no-store';
    }

    const response = await fetch(url, requestInit);
    if (!response.ok) return { users: [], meta: emptyMeta(fallbackLimit) };

    const raw: unknown = await response.json();
    const parsed = unwrapPublicMarketUsersResponse(raw, fallbackLimit);
    debugLogMarketUsersResponse(side, 'ssr-fetch', raw, parsed, { url });
    return parsed;
  } catch {
    return { users: [], meta: emptyMeta(fallbackLimit) };
  }
}
