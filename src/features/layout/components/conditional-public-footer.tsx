'use client';

import { ROUTES } from '@/constants';
import { PublicFooter } from '@/features/layout/components/public-footer';
import { usePathname } from 'next/navigation';

/** در کاتالوگ‌ها فوتر حذف می‌شود؛ لینک‌های مهم در سایدبار فیلتر قرار دارند. تک‌صفحهٔ آگهی فوتر دارد. */
export function ConditionalPublicFooter() {
  const pathname = usePathname();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  if (
    normalizedPath === ROUTES.LISTINGS ||
    normalizedPath === ROUTES.BLOG ||
    normalizedPath === ROUTES.BUYERS ||
    normalizedPath === ROUTES.SELLERS
  ) {
    return null;
  }
  return <PublicFooter />;
}
