'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';
import { Input } from '@/ui/input';
import { AppSelect, type SelectOption } from '@/ui/select';
import { cn } from '@/utils';
import { Layers3, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

export type DataTableCardProps<T extends object> = {
  items: T[];
  title: string;
  subtitle?: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyColSpan: number;

  pageSizeOptions: Array<SelectOption<string>>;
  defaultPageSize?: number;

  searchPlaceholder?: string;
  getSearchText?: (item: T) => string;

  toolbarExtra?: ReactNode;

  itemNoun?: string; // used in pagination meta text

  renderTableHead: () => ReactNode;
  renderRow: (item: T) => ReactNode; // should return <tr>...
  renderCard?: (item: T) => ReactNode;
  getRowKey: (item: T) => string;

  tableClassName?: string;
  cardClassName?: string;

  /**
   * پیش‌فرض: چانک محلی + فوتر «نمایش n از m» و سلکت تعداد ردیف.
   * `false`: همهٔ آیتم‌های فیلترشده رندر می‌شوند؛ اسکرول/صفحه‌بندی با `onEndReached` سمت والد.
   */
  showPaginationFooter?: boolean;
  onEndReached?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
};

export function DataTableCard<T extends object>({
  items,
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  emptyColSpan,
  pageSizeOptions,
  defaultPageSize = 10,
  searchPlaceholder = 'جستجو...',
  getSearchText,
  toolbarExtra,
  itemNoun = 'آیتم',
  renderTableHead,
  renderRow,
  renderCard,
  getRowKey,
  tableClassName,
  cardClassName,
  showPaginationFooter = true,
  onEndReached,
  hasMore = false,
  isLoadingMore = false,
}: DataTableCardProps<T>) {
  const [query, setQuery] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [visibleCount, setVisibleCount] = useState(defaultPageSize);
  const [pageSizeMenuPortal, setPageSizeMenuPortal] = useState<HTMLElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const endSentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPageSizeMenuPortal(document.body);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Reset visible count on data/filter change
  useEffect(() => {
    if (!showPaginationFooter) return;
    setVisibleCount(pageSize);
  }, [items, query, pageSize, showPaginationFooter]);

  const filteredItems = useMemo(() => {
    if (!getSearchText) return items;
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => getSearchText(item).toLowerCase().includes(q));
  }, [items, query, getSearchText]);

  const pageItems = showPaginationFooter ? filteredItems.slice(0, visibleCount) : filteredItems;
  const hasMoreItems = showPaginationFooter && pageItems.length < filteredItems.length;

  const pageSizeValue = useMemo(() => {
    return (
      pageSizeOptions.find((opt) => Number(opt.value) === pageSize) ??
      pageSizeOptions[1] ??
      pageSizeOptions[0]
    );
  }, [pageSize, pageSizeOptions]);

  useEffect(() => {
    if (!showPaginationFooter) return;
    const node = sentinelRef.current;
    if (!node || !hasMoreItems) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit) {
          setVisibleCount((prev) => Math.min(prev + pageSize, filteredItems.length));
        }
      },
      { root: null, rootMargin: '200px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMoreItems, filteredItems.length, pageSize, showPaginationFooter]);

  useEffect(() => {
    if (showPaginationFooter || !onEndReached || !hasMore || isLoadingMore) return;
    const node = endSentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit) onEndReached();
      },
      { root: null, rootMargin: '240px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [showPaginationFooter, onEndReached, hasMore, isLoadingMore]);

  return (
    <Card
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_36px_rgba(15,23,42,0.06)]',
        cardClassName
      )}
    >
      <CardHeader className="flex flex-col gap-4 border-b w-full border-muted-foreground/22 bg-secondary/25 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full">
          <CardTitle className="text-[15px] font-extrabold">{title}</CardTitle>
          {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        <div className="flex w-full  flex-row items-center gap-2 sm:justify-end w-full">
          {getSearchText ? (
            <div className="relative min-w-[220px]">
              <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-10 pr-9"
              />
            </div>
          ) : null}

          {toolbarExtra ? toolbarExtra : null}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {renderCard ? (
          pageItems.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <Layers3 className="size-6" />
              </div>
              <p className="text-lg font-extrabold text-foreground">{emptyTitle}</p>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground">{emptyDescription}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 lg:grid-cols-3 sm:p-4">
              {pageItems.map((item) => (
                <Fragment key={getRowKey(item)}>{renderCard(item)}</Fragment>
              ))}
            </div>
          )
        ) : (
          <div className="overflow-x-auto">
            <table className={cn('w-full min-w-[840px] text-right', tableClassName)}>
              <thead className="border-b border-border bg-secondary/50">{renderTableHead()}</thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={emptyColSpan}>
                      <div className="flex flex-col items-center px-4 py-16 text-center">
                        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                          <Layers3 className="size-6" />
                        </div>
                        <p className="text-lg font-extrabold text-foreground">{emptyTitle}</p>
                        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                          {emptyDescription}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageItems.map((item) => (
                    <Fragment key={getRowKey(item)}>{renderRow(item)}</Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {showPaginationFooter ? (
          <>
            <div className="flex flex-col items-start justify-between gap-3 border-t border-muted-foreground/22 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-muted-foreground">
                نمایش {pageItems.length} مورد از {filteredItems.length} {itemNoun}
              </p>
              <div className="flex items-center gap-2">
                <AppSelect
                  compact
                  options={pageSizeOptions}
                  value={pageSizeValue}
                  onChange={(next) => {
                    setPageSize(Number(next?.value ?? defaultPageSize));
                  }}
                  containerClassName="min-w-[110px]"
                  menuPortalTarget={pageSizeMenuPortal}
                />
              </div>
            </div>
            <div ref={sentinelRef} className="h-3 w-full" aria-hidden />
          </>
        ) : (
          <>
            {isLoadingMore ? (
              <div className="border-t border-muted-foreground/22 px-5 py-3 text-center text-sm text-muted-foreground">
                در حال بارگذاری…
              </div>
            ) : null}
            <div ref={endSentinelRef} className="h-3 w-full shrink-0" aria-hidden />
          </>
        )}
      </CardContent>
    </Card>
  );
}
