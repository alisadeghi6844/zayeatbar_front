'use client';

import type { PublicPriceRow } from '@/lib/public-prices-fetch';
import { Input } from '@/shared/ui/input';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

function formatPriceValue(value: number): string {
  return Math.round(value).toLocaleString('fa-IR');
}

function PriceRangeCell({ min, max }: { min: number | null; max: number | null }) {
  const minValue = min === null ? 0 : Math.round(min);
  const maxValue = max === null ? 0 : Math.round(max);
  const hasMin = minValue > 0;
  const hasMax = maxValue > 0;

  if (!hasMin && !hasMax) {
    return <span className="text-xs text-muted-foreground">نامشخص</span>;
  }

  if (!hasMin && hasMax)
    return (
      <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground">
        {formatPriceValue(maxValue)} تومان
      </span>
    );

  if (hasMin && !hasMax)
    return (
      <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground">
        {formatPriceValue(minValue)} تومان
      </span>
    );

  return (
    <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground">
      {formatPriceValue(minValue)} تا {formatPriceValue(maxValue)} تومان
    </span>
  );
}

export function PricesCategoryTableBlock({ rows }: { rows: PublicPriceRow[] }) {
  const [query, setQuery] = useState('');

  const filteredRows = useMemo(() => {
    const t = query.trim().replace(/\s+/g, ' ');
    if (!t) return rows;
    const lower = t.toLowerCase();
    return rows.filter((row) => {
      const name = row.productName?.trim() ?? '';
      if (!name) return false;
      return name.includes(t) || name.toLowerCase().includes(lower);
    });
  }, [rows, query]);

  return (
    <>
      <div className="relative border-b border-border/60 bg-card px-3 py-2.5 max-sm:px-2 max-sm:py-2">
        <Search
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground max-sm:right-2.5"
          aria-hidden
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          enterKeyHint="search"
          placeholder="جستجو در نام محصول این جدول…"
          className="h-10 border-border/80 bg-secondary/50 pr-10 text-sm placeholder:text-muted-foreground/80 max-sm:h-9 max-sm:text-[13px]"
          dir="rtl"
          aria-label="جستجو در نام محصولات این دسته"
        />
      </div>
      <div className="h-[60vh] overflow-x-auto overflow-y-auto bg-card [scrollbar-width:thin] [scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/35 [&::-webkit-scrollbar-track]:bg-transparent">
        <table className="w-full min-w-[360px] text-right">
          <thead className="sticky top-0 z-10 bg-secondary/55 text-[14px] text-muted-foreground backdrop-blur">
            <tr>
              <th className="px-3 py-2 font-bold">نام محصول</th>
              <th className="px-3 py-2 font-bold">قیمت عمده</th>
              <th className="px-3 py-2 font-bold">قیمت خرده</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="border-t border-border/70 px-3 py-8 text-center text-sm text-muted-foreground"
                >
                  محصولی با این عبارت در این جدول یافت نشد.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr
                  key={row.key}
                  className="border-t border-border/70 even:bg-secondary/15 hover:bg-orange-500/5"
                >
                  <td className="px-3 py-2.5 text-[16px] font-bold text-foreground">
                    {row.productName}
                  </td>
                  <td className="px-3 py-2.5 text-[14px] text-foreground">
                    <PriceRangeCell min={row.wholesaleMin} max={row.wholesaleMax} />
                  </td>
                  <td className="px-3 py-2.5 text-[14px] text-foreground">
                    <PriceRangeCell min={row.retailMin} max={row.retailMax} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
