import { ROUTES } from '@/constants';
import type { ListingType } from '@/types';

export function normalizePathname(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

/** مسیرهای فرم چندمرحله‌ای ثبت/ویرایش آگهی خرید یا فروش */
export function isPostAdFlowPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return path.startsWith(ROUTES.POST_AD_SALE) || path.startsWith(ROUTES.POST_AD_BUY);
}

export function listingTypeFromPostAdPath(pathname: string): ListingType {
  const path = normalizePathname(pathname);
  return path.startsWith(ROUTES.POST_AD_BUY) ? 'BUY' : 'SELL';
}
