'use client';

import { ListingsCrudTable } from '@/features/dashboard/components/listings-crud-table';
import { ListingsStatusTabs } from '@/features/dashboard/components/listings-status-tabs';
import { useMyListingsInfinite } from '@/hooks/queries';
import type { Listing } from '@/types';
import { Card } from '@/ui/card';
import { parseMyListingsCreatedAtSort, toggleMyListingsCreatedAtSort } from '@/utils';
import { parseListingTab, tabToMyListingsFilters } from '@/utils/listing-tab';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

export default function SellListingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = parseListingTab(searchParams);
  const categoryId = searchParams.get('categoryId')?.trim() ?? '';

  const [titleInput, setTitleInput] = useState('');
  const [debouncedTitle, setDebouncedTitle] = useState('');

  const setCategoryId = useCallback(
    (next: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const trimmed = next.trim();
      if (trimmed) params.set('categoryId', trimmed);
      else params.delete('categoryId');
      const q = params.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedTitle(titleInput.trim()), 1500);
    return () => window.clearTimeout(id);
  }, [titleInput]);

  const hasActiveFilters = useMemo(
    () => Boolean(debouncedTitle || categoryId || titleInput.trim()),
    [debouncedTitle, categoryId, titleInput]
  );

  const clearFilters = () => {
    setTitleInput('');
    setDebouncedTitle('');
    const params = new URLSearchParams(searchParams.toString());
    params.delete('categoryId');
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const filters = useMemo(() => {
    const createdAtSort = parseMyListingsCreatedAtSort(searchParams);
    return {
      ...tabToMyListingsFilters('SELL', tab),
      ...(debouncedTitle ? { title: debouncedTitle } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...createdAtSort,
    };
  }, [tab, debouncedTitle, categoryId, searchParams]);

  const toggleCreatedAtSort = useCallback(() => {
    const next = toggleMyListingsCreatedAtSort(searchParams);
    const q = next.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const createdAtSortOrder = filters.sortBy === 'createdAt' ? (filters.sortOrder ?? 'asc') : null;

  const { data, fetchNextPage, hasNextPage, isPending, isFetchingNextPage } =
    useMyListingsInfinite(filters);

  const items = useMemo(() => {
    const pages = data?.pages;
    if (!pages?.length) return [];
    const seen = new Set<string>();
    const out: Listing[] = [];
    for (const page of pages) {
      for (const item of page) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [data?.pages]);

  const loadMore = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  return (
    <div className="space-y-4 pb-24 md:pb-0">
      <section className="rounded-2xl border border-border bg-gradient-to-b from-card to-secondary/20 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-extrabold text-foreground">آگهی‌های فروش من</h1>
          <ListingsStatusTabs type="SELL" activeTab={tab} />
        </div>
      </section>

      {isPending && items.length === 0 ? (
        <Card className="rounded-2xl border-border bg-card p-12">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-primary border-b-transparent" />
        </Card>
      ) : (
        <ListingsCrudTable
          listingType="SELL"
          items={items}
          infiniteScroll
          onLoadMore={loadMore}
          hasMore={Boolean(hasNextPage)}
          isLoadingMore={isFetchingNextPage}
          titleQuery={titleInput}
          onTitleQueryChange={setTitleInput}
          categoryId={categoryId}
          onCategoryIdChange={setCategoryId}
          createdAtSortOrder={createdAtSortOrder}
          onCreatedAtSortClick={toggleCreatedAtSort}
          showClearFilters={hasActiveFilters}
          onClearFilters={clearFilters}
          title="لیست آگهی‌ها"
          emptyTitle="آگهی‌ای برای نمایش وجود ندارد"
          emptyDescription="در تب انتخاب‌شده، آگهی‌ای ثبت نشده است."
        />
      )}
    </div>
  );
}
