'use client';

import {
  SCRAP_CALCULATOR_BANNER_IMAGES,
  ScrapPricesCalculatorBanner,
} from '@/features/home/components/landing/scrap-prices-calculator-banner';
import { PricesCategorySearch } from '@/features/prices/components/prices-category-search';
import { PricesCategoryTabs } from '@/features/prices/components/prices-category-tabs';
import { PricesProductCarousel } from '@/features/prices/components/prices-product-carousel';
import { resolveInitialCategoryId } from '@/features/prices/lib/category-tab-meta';
import type { PublicPriceCategoryTable } from '@/lib/public-prices-fetch';
import { formatFaDateTimeInIran } from '@/utils';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type PublicPricesDashboardProps = {
  groups: PublicPriceCategoryTable[];
  initialCategoryId?: string;
  initialSearch?: string;
};

function normalizeSearch(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

const SEARCH_URL_DEBOUNCE_MS = 450;

export function PublicPricesDashboard({
  groups,
  initialCategoryId,
  initialSearch = '',
}: PublicPricesDashboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [activeCategoryId, setActiveCategoryId] = useState(
    () => resolveInitialCategoryId(groups, initialCategoryId) ?? ''
  );

  useEffect(() => {
    const next = resolveInitialCategoryId(groups, initialCategoryId);
    if (next) setActiveCategoryId(next);
  }, [groups, initialCategoryId]);

  const updateUrl = useCallback(
    (next: { categoryId?: string; name?: string }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (next.categoryId !== undefined) {
        if (next.categoryId) params.set('category_id', next.categoryId);
        else params.delete('category_id');
      }

      if (next.name !== undefined) {
        const trimmed = next.name.trim();
        if (trimmed) params.set('name', trimmed);
        else params.delete('name');
      }

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const handleCategoryChange = useCallback(
    (categoryId: string) => {
      setActiveCategoryId(categoryId);
      updateUrl({ categoryId });
    },
    [updateUrl]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);

      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = setTimeout(() => {
        updateUrl({ name: value });
      }, SEARCH_URL_DEBOUNCE_MS);
    },
    [updateUrl]
  );

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, []);

  const activeGroup = useMemo(
    () => groups.find((g) => g.categoryId === activeCategoryId) ?? groups[0],
    [activeCategoryId, groups]
  );

  const filteredRows = useMemo(() => {
    if (!activeGroup) return [];
    const needle = normalizeSearch(searchQuery);
    if (!needle) return activeGroup.rows;
    return activeGroup.rows.filter((row) => {
      const name = row.productName?.trim().toLowerCase() ?? '';
      return name.includes(needle);
    });
  }, [activeGroup, searchQuery]);

  const totalInCategory = activeGroup?.rows.length ?? 0;
  const isSearchActive = searchQuery.trim().length > 0;

  if (!groups.length) {
    return (
      <section className="rounded-3xl border border-border bg-background p-10 text-center text-sm text-muted-foreground shadow-sm">
        در حال حاضر داده‌ای برای نمایش قیمت‌ها موجود نیست.
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-0">
      <PricesCategoryTabs
        groups={groups}
        activeCategoryId={activeGroup?.categoryId ?? activeCategoryId}
        onCategoryChange={handleCategoryChange}
      />

      {activeGroup ? (
        <PricesCategorySearch
          categoryName={activeGroup.categoryName}
          value={searchQuery}
          onChange={handleSearchChange}
          resultCount={filteredRows.length}
          totalCount={totalInCategory}
        />
      ) : null}

      {activeGroup?.inquiryAt ? (
        <p className="mb-1 hidden text-center text-[10px] text-muted-foreground sm:block sm:text-right">
          تاریخ استعلام {activeGroup.categoryName}:{' '}
          {formatFaDateTimeInIran(activeGroup.inquiryAt, '-')}
        </p>
      ) : null}

      <section aria-labelledby="prices-carousel-heading" className="relative mt-2 w-full sm:mt-4">
        <h2
          id="prices-carousel-heading"
          className="mb-1.5 text-sm font-bold text-foreground sm:mb-3 sm:text-base"
        >
          قیمت محصولات {activeGroup?.categoryName ?? ''}
        </h2>
        <PricesProductCarousel
          key={activeGroup?.categoryId ?? 'empty'}
          categoryKey={`${activeGroup?.categoryId ?? ''}-${searchQuery}`}
          rows={filteredRows}
          emptyMessage={
            isSearchActive
              ? `محصولی با عبارت «${searchQuery.trim()}» در دسته ${activeGroup?.categoryName ?? ''} پیدا نشد. عبارت را تغییر دهید یا پاک کنید.`
              : undefined
          }
        />
      </section>

      <ScrapPricesCalculatorBanner
        layout="card"
        imageSrc={SCRAP_CALCULATOR_BANNER_IMAGES.home}
        className="mt-8 mb-0 max-md:min-h-[190px] max-md:aspect-[2/1] md:hidden"
      />
      <ScrapPricesCalculatorBanner
        layout="strip"
        imageSrc={SCRAP_CALCULATOR_BANNER_IMAGES.prices}
        className="mt-[60px] hidden md:flex"
      />
    </div>
  );
}
