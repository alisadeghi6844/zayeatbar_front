import { COOKIE_KEYS } from '@/constants';
import { cookies } from 'next/headers';

/** فقط از Server Components / Route Handlers — نه از ماژول‌های مشترک با کلاینت. */
export async function resolveAccessTokenFromCookies(): Promise<string | null> {
  const c = await cookies();
  return c.get(COOKIE_KEYS.ACCESS_TOKEN)?.value ?? null;
}
