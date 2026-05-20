'use client';

import { Input } from '@/shared/ui/input';
import { cn } from '@/utils';
import { Search, X } from 'lucide-react';

type PricesCategorySearchProps = {
  categoryName: string;
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  totalCount: number;
  className?: string;
};

export function PricesCategorySearch({
  categoryName,
  value,
  onChange,
  resultCount,
  totalCount,
  className,
}: PricesCategorySearchProps) {
  const trimmed = value.trim();
  const isFiltering = trimmed.length > 0;
  const hasResults = resultCount > 0;

  return (
    <section
      aria-label={`جستجو در محصولات ${categoryName}`}
      className={cn('mb-3 sm:mb-5', className)}
    >
      <label htmlFor="prices-category-search" className="sr-only">
        جستجو در {categoryName}
      </label>

      <div className="relative ml-auto w-full max-w-full md:max-w-[50%]">
        <Search
          className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground/70 max-sm:right-3 max-sm:h-[18px] max-sm:w-[18px]"
          aria-hidden
        />
        <Input
          id="prices-category-search"
          type="text"
          inputMode="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="جستجو…"
          enterKeyHint="search"
          autoComplete="off"
          className="h-9 min-h-9 rounded-lg border-border/60 bg-white py-2 ps-9 pe-8 text-sm shadow-none placeholder:text-muted-foreground/70 max-sm:h-11 max-sm:min-h-11 max-sm:border-border/40 max-sm:py-2.5 max-sm:ps-10 max-sm:pe-9 lg:max-[998px]:bg-white"
          dir="rtl"
        />
        {isFiltering ? (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-1/2 left-1.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground max-sm:left-2 max-sm:h-7 max-sm:w-7"
            aria-label="پاک کردن جستجو"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        ) : null}
      </div>

      {isFiltering ? (
        <p
          className={cn(
            'mt-1.5 text-left text-[11px] font-medium tabular-nums sm:text-xs',
            hasResults ? 'text-muted-foreground' : 'text-destructive'
          )}
          aria-live="polite"
        >
          {hasResults
            ? `${resultCount.toLocaleString('fa-IR')} از ${totalCount.toLocaleString('fa-IR')}`
            : 'نتیجه‌ای یافت نشد'}
        </p>
      ) : null}
    </section>
  );
}
