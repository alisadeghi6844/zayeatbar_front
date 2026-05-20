import { ROUTES } from '@/constants';
import { formatPriceRangeCompact } from '@/features/prices/lib/format-price-range-compact';
import type { PublicPriceRow } from '@/lib/public-prices-fetch';
import { cn } from '@/utils';
import { ArrowLeft, Layers, Package, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

type PriceProductCardProps = {
  row: PublicPriceRow;
  className?: string;
};

export function PriceProductCard({ row, className }: PriceProductCardProps) {
  const href = ROUTES.PRICE_DETAIL(row.key);
  const wholesaleLabel = formatPriceRangeCompact(row.wholesaleMin, row.wholesaleMax);
  const retailLabel = formatPriceRangeCompact(row.retailMin, row.retailMax);

  return (
    <Link
      href={href}
      className={cn(
        'group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-lg border border-border bg-background p-2 transition-colors sm:rounded-xl sm:p-3',
        'hover:border-primary hover:bg-primary/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        className
      )}
    >
      <div className="mb-1.5 flex items-start gap-1.5 sm:mb-2 sm:gap-2">
        <div className="rounded-lg bg-secondary/50 p-1 text-primary sm:p-1.5">
          <Layers className="h-3.5 w-3.5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13px] font-bold leading-snug text-foreground group-hover:text-primary">
            {row.productName}
          </h3>
        </div>
      </div>

      <div className="mb-1.5 space-y-1 rounded-lg border border-border/50 bg-secondary/25 px-2 py-1.5 sm:mb-2 sm:space-y-1.5 sm:px-2.5 sm:py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
            <Package className="h-3 w-3 shrink-0" aria-hidden />
            عمده
          </span>
          <span className="text-left text-xs font-bold text-foreground">{wholesaleLabel}</span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border/40 pt-1.5">
          <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
            <ShoppingBag className="h-3 w-3 shrink-0" aria-hidden />
            خرده
          </span>
          <span className="text-left text-[11px] font-semibold text-muted-foreground">
            {retailLabel}
          </span>
        </div>
      </div>

      <span className="mt-auto flex items-center justify-center gap-1 pt-1 text-[11px] font-semibold text-primary">
        جزئیات
        <ArrowLeft
          className="h-3 w-3 transition-transform group-hover:-translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  );
}
