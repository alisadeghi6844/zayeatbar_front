'use client';

import { ROUTES } from '@/constants';
import { BrowseFiltersHead, BrowseFiltersPanel } from '@/features/browse-layout';
import { Button } from '@/ui/button';
import { cn } from '@/utils';
import { SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export type BrowseCatalogFiltersAsideProps = {
  /** عنوان هدر (پیش‌فرض: «فیلترها» + آیکن) */
  title?: ReactNode;
  /** لینک «حذف همه» */
  clearHref?: string;
  /** کلاس اضافه روی لایهٔ اسکرول (زیر هدر)، مثلاً سقف ارتفاع جایگزین */
  scrollableClassName?: string;
  /** بلوک‌های فیلتر تزریق‌شده از بیرون */
  children: ReactNode;
  /** انتهای پنل (ثابت، زیر اسکرول) — مثلاً لینک‌های فوتر در کاتالوگ */
  sidebarFooter?: ReactNode;
};

/**
 * پوستهٔ سایدبار فیلتر کاتالوگ: هدر ثابت + `children` داینامیک.
 */
export function BrowseCatalogFiltersAside({
  title,
  clearHref = ROUTES.LISTINGS,
  scrollableClassName,
  children,
  sidebarFooter,
}: BrowseCatalogFiltersAsideProps) {
  return (
    <BrowseFiltersPanel
      className={cn(
        'flex h-full min-h-0 max-h-[77vh] w-full min-w-0 flex-col overflow-hidden',
        'lg:min-h-0 lg:flex-1'
      )}
    >
      <BrowseFiltersHead
        className="shrink-0 rounded-t-[22px] bg-card"
        title={
          title ?? (
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal
                className="h-[18px] w-[18px] shrink-0 text-foreground"
                aria-hidden
              />
              فیلترها
            </span>
          )
        }
        trailing={
          <Button
            type="button"
            variant="ghost"
            className="h-auto px-2 py-1 text-[13px] font-bold text-destructive hover:text-destructive"
            asChild
          >
            <Link href={clearHref}>حذف همه</Link>
          </Button>
        }
      />
      <div
        className={cn(
          'min-h-0 min-w-0 flex-1 touch-pan-y overflow-y-auto overflow-x-hidden overscroll-y-contain [-webkit-overflow-scrolling:touch] filter-aside-no-scrollbar',
          scrollableClassName
        )}
      >
        {children}
        {sidebarFooter ? <div className="shrink-0 bg-card">{sidebarFooter}</div> : null}
      </div>
    </BrowseFiltersPanel>
  );
}
