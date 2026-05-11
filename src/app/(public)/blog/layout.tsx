'use client';

import { ROUTES } from '@/constants';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

/**
 * فقط کاتالوگ `/blog`: ارتفاع ویوپورت منهای هدر، بدون اسکرول سند —
 * اسکرول داخل نتایج (و اینفینیتی اسکرول) مثل صفحه آگهی‌ها.
 */
export default function BlogSegmentLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isCatalog = pathname === ROUTES.BLOG;

  useEffect(() => {
    if (!isCatalog) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [isCatalog]);

  if (!isCatalog) return <>{children}</>;
  return (
    <div className="flex h-[calc(100dvh-6rem-16px)] max-h-[calc(100dvh-6rem-16px)] min-h-0 flex-1 flex-col overflow-hidden px-0 overscroll-none max-sm:px-2">
      {children}
    </div>
  );
}
