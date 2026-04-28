'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * با هر تغییر مسیر (pathname) در App Router، اسکرول به ابتدای صفحه.
 * تغییر فقط query روی همان pathname را پوشش نمی‌دهد؛ برای آن موارد در همان فلو محلی scroll بماند.
 */
export function ScrollToTopOnRouteChange() {
  const pathname = usePathname();
  const previousPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    if (previousPathnameRef.current === null) {
      previousPathnameRef.current = pathname;
      return;
    }
    if (previousPathnameRef.current === pathname) return;

    previousPathnameRef.current = pathname;
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
