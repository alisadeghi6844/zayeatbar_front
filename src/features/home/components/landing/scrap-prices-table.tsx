'use client';

import { ROUTES } from '@/constants';
import { PriceRangeCell } from '@/features/prices/lib/price-range-display';
import Link from 'next/link';

type PriceRow = {
  key: string;
  productName: string;
  wholesaleMin: number | null;
  wholesaleMax: number | null;
  retailMin: number | null;
  retailMax: number | null;
};

type ScrapPricesTableProps = {
  rows: PriceRow[];
  categoryId: string;
};

const MOBILE_ROWS_VISIBLE = 6;

export function ScrapPricesTable({ rows, categoryId }: ScrapPricesTableProps) {
  const categoryPricesHref = ROUTES.PRICES_BY_CATEGORY(categoryId);

  return (
    <>
      <div className="overflow-x-auto bg-card min-[998px]:h-[60vh] min-[998px]:overflow-y-auto min-[998px]:[scrollbar-width:thin] min-[998px]:[scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent] min-[998px]:[&::-webkit-scrollbar]:h-1 min-[998px]:[&::-webkit-scrollbar]:w-1 min-[998px]:[&::-webkit-scrollbar-thumb]:rounded-full min-[998px]:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/35 min-[998px]:[&::-webkit-scrollbar-track]:bg-transparent">
        <table className="w-full min-w-[340px] text-right max-sm:min-w-[280px]">
          <thead className="sticky top-0 z-10 border-b border-border/60 bg-secondary/55 text-[13px] text-muted-foreground backdrop-blur max-sm:text-[10px]">
            <tr>
              <th className="px-3 py-2.5 font-bold max-sm:px-1.5 max-sm:py-1.5">نام محصول</th>
              <th className="px-3 py-2.5 font-bold max-sm:px-1.5 max-sm:py-1.5">عمده</th>
              <th className="px-3 py-2.5 font-bold max-sm:px-1.5 max-sm:py-1.5">خرده</th>
              <th className="hidden w-[88px] px-2 py-2.5 font-bold min-[998px]:table-cell">
                مشاهده
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const href = ROUTES.PRICE_DETAIL(row.key);
              const hideOnMobile = index >= MOBILE_ROWS_VISIBLE;
              return (
                <tr
                  key={row.key}
                  className={
                    hideOnMobile
                      ? 'hidden border-t border-border/70 even:bg-secondary/15 min-[998px]:table-row'
                      : 'border-t border-border/70 even:bg-secondary/15'
                  }
                >
                  <td className="px-3 py-3 text-[14px] font-bold leading-6 text-orange-600 max-sm:px-1.5 max-sm:py-1.5 max-sm:text-[11px] max-sm:leading-4">
                    <Link
                      href={href}
                      className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      {row.productName}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-[13px] text-foreground max-sm:px-1.5 max-sm:py-1.5">
                    <PriceRangeCell
                      min={row.wholesaleMin}
                      max={row.wholesaleMax}
                      className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px] max-sm:leading-tight"
                    />
                  </td>
                  <td className="px-3 py-3 text-[13px] text-foreground max-sm:px-1.5 max-sm:py-1.5">
                    <PriceRangeCell
                      min={row.retailMin}
                      max={row.retailMax}
                      className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px] max-sm:leading-tight"
                    />
                  </td>
                  <td className="hidden px-2 py-3 text-center min-[998px]:table-cell">
                    <Link
                      href={href}
                      className="inline-flex min-h-8 items-center justify-center rounded-md border border-primary/25 bg-primary/5 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      مشاهده
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-border/70 bg-secondary/20 px-3 py-2.5 text-center max-sm:px-2 max-sm:py-2 min-[998px]:hidden">
        <Link
          href={categoryPricesHref}
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 max-sm:text-xs"
        >
          مشاهده همه
        </Link>
      </div>
    </>
  );
}
