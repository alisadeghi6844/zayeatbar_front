'use client';

import { ROUTES } from '@/constants';
import { PublicFooter } from '@/features/layout/components/public-footer';
import { usePathname } from 'next/navigation';

/** در کاتالوگ آگهی‌ها (`/listings`) فوتر حذف می‌شود؛ لینک‌های مهم در سایدبار فیلتر قرار دارند. */
export function ConditionalPublicFooter() {
  const pathname = usePathname();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  if (normalizedPath === ROUTES.LISTINGS || normalizedPath === ROUTES.BLOG) return null;
  return <PublicFooter />;
}
