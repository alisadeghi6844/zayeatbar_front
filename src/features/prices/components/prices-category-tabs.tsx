'use client';

import { getCategoryTabMeta } from '@/features/prices/lib/category-tab-meta';
import type { PublicPriceCategoryTable } from '@/lib/public-prices-fetch';
import { cn } from '@/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect } from 'react';

type PricesCategoryTabsProps = {
  groups: PublicPriceCategoryTable[];
  activeCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
};

type TabButtonProps = {
  group: PublicPriceCategoryTable;
  isActive: boolean;
  onSelect: () => void;
  className?: string;
};

function PricesCategoryTabButton({ group, isActive, onSelect, className }: TabButtonProps) {
  const { icon: Icon, showHotBadge } = getCategoryTabMeta(group.categoryName);
  const count = group.rows.length;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onSelect}
      className={cn(
        'relative flex w-auto cursor-pointer items-center rounded-xl font-semibold transition-all duration-200',
        'max-sm:gap-1.5 max-sm:px-2.5 max-sm:py-1.5 max-sm:text-xs max-sm:min-h-9',
        'sm:min-h-[3rem] sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-base',
        isActive
          ? 'bg-background font-bold text-primary shadow-[0_6px_20px_rgba(15,23,42,0.08)] ring-1 ring-border/80'
          : 'text-muted-foreground hover:bg-background/55 hover:text-foreground hover:shadow-sm',
        className
      )}
    >
      <Icon
        className={cn(
          'shrink-0 max-sm:h-4 max-sm:w-4 sm:h-5 sm:w-5',
          isActive ? 'text-primary' : 'text-muted-foreground'
        )}
        aria-hidden
      />
      <span className="whitespace-nowrap">{group.categoryName}</span>
      <span
        className={cn(
          'shrink-0 rounded-md px-1 py-0.5 font-semibold tabular-nums max-sm:text-[10px] sm:px-1.5 sm:py-0.5 sm:text-sm',
          isActive ? 'bg-primary/12 text-primary' : 'bg-background/40 text-muted-foreground'
        )}
      >
        {count.toLocaleString('fa-IR')}
      </span>
      {showHotBadge ? (
        <span className="mr-0.5 shrink-0 rounded-full bg-gradient-to-bl from-red-500 to-red-600 px-1.5 py-0.5 text-[8px] font-bold leading-none text-white shadow-sm ring-1 ring-red-400/40 sm:px-2 sm:text-[10px]">
          داغ
        </span>
      ) : null}
    </button>
  );
}

export function PricesCategoryTabs({
  groups,
  activeCategoryId,
  onCategoryChange,
}: PricesCategoryTabsProps) {
  const activeIndex = Math.max(
    0,
    groups.findIndex((g) => g.categoryId === activeCategoryId)
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      axis: 'x',
      direction: 'rtl',
      align: 'start',
      containScroll: 'trimSnaps',
      dragFree: false,
      loop: false,
    },
    []
  );

  const scrollToActive = useCallback(() => {
    if (!emblaApi || activeIndex < 0) return;
    emblaApi.scrollTo(activeIndex, true);
  }, [emblaApi, activeIndex]);

  useEffect(() => {
    scrollToActive();
  }, [scrollToActive]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-init when category groups list changes
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    scrollToActive();
  }, [emblaApi, groups, scrollToActive]);

  const tabShellClass =
    'rounded-2xl border border-border/70 bg-gradient-to-b from-secondary/55 via-secondary/35 to-secondary/20 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-1.5';

  return (
    <div
      role="tablist"
      aria-label="دسته‌بندی قیمت‌ها"
      className="mb-4 max-sm:-mx-4 max-sm:mb-3 sm:mb-5"
    >
      <div className={cn('sm:hidden p-px')}>
        <div ref={emblaRef} className="overflow-hidden pb-1" dir="rtl">
          <div className="flex touch-pan-y gap-1.5">
            {groups.map((group) => {
              const isActive = group.categoryId === activeCategoryId;
              return (
                <div key={group.categoryId} className="shrink-0 flex-[0_0_auto]">
                  <PricesCategoryTabButton
                    group={group}
                    isActive={isActive}
                    onSelect={() => onCategoryChange(group.categoryId)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className={cn(
          'mx-auto hidden max-w-3xl flex-wrap items-center justify-center gap-1.5 sm:flex',
          tabShellClass
        )}
      >
        {groups.map((group) => {
          const isActive = group.categoryId === activeCategoryId;
          return (
            <PricesCategoryTabButton
              key={group.categoryId}
              group={group}
              isActive={isActive}
              onSelect={() => onCategoryChange(group.categoryId)}
              className="w-auto"
            />
          );
        })}
      </div>
    </div>
  );
}
