'use client';

import { Button } from '@/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';
import { Input } from '@/ui/input';
import { AppSelect, type SelectOption } from '@/ui/select';
import { cn } from '@/utils';
import { ChevronLeft, ChevronRight, Layers3, SlidersHorizontal } from 'lucide-react';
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
  getRowKey: (item: T) => string;

  tableClassName?: string;
  cardClassName?: string;
};

/** دکمهٔ قبلی/بعدی: عرض icon-sm (۳۲px) + ۶px */
const PAGINATION_NAV_BUTTON_CLASS = 'h-8 w-[38px] min-w-[38px] max-w-[38px] shrink-0 px-0';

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
  getRowKey,
  tableClassName,
  cardClassName,
}: DataTableCardProps<T>) {
  const [query, setQuery] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [page, setPage] = useState(1);
  const skipPaginationScrollRef = useRef(true);
  const [pageSizeMenuPortal, setPageSizeMenuPortal] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPageSizeMenuPortal(document.body);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Reset page on data/filter change
  useEffect(() => {
    setPage(1);
  }, [items, query, pageSize]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Scroll to top on page change
  useEffect(() => {
    if (skipPaginationScrollRef.current) {
      skipPaginationScrollRef.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const filteredItems = useMemo(() => {
    if (!getSearchText) return items;
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => getSearchText(item).toLowerCase().includes(q));
  }, [items, query, getSearchText]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const pageSizeValue = useMemo(() => {
    return (
      pageSizeOptions.find((opt) => Number(opt.value) === pageSize) ??
      pageSizeOptions[1] ??
      pageSizeOptions[0]
    );
  }, [pageSize, pageSizeOptions]);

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

            <Button
              variant="outline"
              size="icon-sm"
              className={PAGINATION_NAV_BUTTON_CLASS}
              disabled={currentPage <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              aria-label="صفحه قبل"
            >
              <ChevronRight className="size-4" />
            </Button>

            <span className="min-w-20 text-center text-sm font-semibold text-foreground">
              {currentPage} / {totalPages}
            </span>

            <Button
              variant="outline"
              size="icon-sm"
              className={PAGINATION_NAV_BUTTON_CLASS}
              disabled={currentPage >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              aria-label="صفحه بعد"
            >
              <ChevronLeft className="size-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
