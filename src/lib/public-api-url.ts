import { API_BASE_URL } from '@/constants';

/** پایهٔ API عمومی — همان `NEXT_PUBLIC_API_URL` که در axios و بقیه fetchها استفاده می‌شود. */
export function publicApiBaseUrl(): string {
  return API_BASE_URL.replace(/\/$/, '');
}

/** مسیر نسبی به API کامل؛ مثال: `/price/products/10/trend` → `http://host/api/price/products/10/trend` */
export function publicApiUrl(pathname: string, searchParams?: URLSearchParams): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const qs = searchParams?.toString();
  return qs ? `${publicApiBaseUrl()}${path}?${qs}` : `${publicApiBaseUrl()}${path}`;
}
