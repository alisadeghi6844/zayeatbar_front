import {
  formatMarketPriceLabel,
  formatPriceDetailUpdatedAt,
  resolveMarketAveragePrice,
  resolvePriceDetailTrendChange,
} from '@/features/price-detail/lib/price-detail-display';
import type { PublicPriceProductDetail } from '@/lib/public-prices-fetch';
import { cn } from '@/utils';
import { Clock, TrendingDown, TrendingUp } from 'lucide-react';

type PriceDetailHeroCardProps = {
  detail: PublicPriceProductDetail;
};

export function PriceDetailHeroCard({ detail }: PriceDetailHeroCardProps) {
  const averagePrice = resolveMarketAveragePrice(detail);
  const change = resolvePriceDetailTrendChange(detail, 'retail');

  return (
    <section
      className="relative overflow-hidden rounded-lg border border-border bg-card p-2.5 shadow-sm max-sm:shadow-none sm:rounded-2xl sm:p-6 sm:shadow-md lg:rounded-3xl lg:p-8 lg:shadow-xl lg:shadow-black/5"
      aria-labelledby="price-detail-hero-heading"
    >
      <div
        className="absolute top-0 right-0 hidden h-full w-1.5 bg-primary sm:block lg:w-2"
        aria-hidden
      />
      <div className="relative flex flex-col gap-2.5 sm:gap-5 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="min-w-0 flex-1">
          <h1
            id="price-detail-hero-heading"
            className="mb-1 text-[15px] font-black leading-tight text-foreground sm:mb-2 sm:text-2xl sm:leading-snug lg:text-3xl"
          >
            قیمت روز {detail.productName}
          </h1>
          <p className="sr-only">
            قیمت روز {detail.productName} در دسته {detail.categoryName} — نمودار روند قیمت خرده و
            عمده و آگهی‌های مرتبط خرید و فروش.
          </p>
          <p className="inline-flex flex-wrap items-center gap-0.5 text-[10px] text-muted-foreground sm:gap-1.5 sm:text-sm">
            <Clock className="size-3 shrink-0 sm:size-4" aria-hidden />
            <span>آخرین بروزرسانی:</span>
            {detail.updatedAt ? (
              <time dateTime={detail.updatedAt} className="font-medium text-foreground/80">
                {formatPriceDetailUpdatedAt(detail.updatedAt)}
              </time>
            ) : (
              <span>{formatPriceDetailUpdatedAt(detail.updatedAt)}</span>
            )}
          </p>
        </div>

        <div className="w-full shrink-0 rounded-md border border-border bg-secondary/30 px-2 py-1.5 sm:rounded-xl sm:px-4 sm:py-3 md:w-auto md:min-w-[220px] lg:min-w-[240px]">
          <p className="mb-0 text-[10px] font-semibold text-muted-foreground sm:mb-1 sm:text-sm sm:font-bold">
            میانگین قیمت بازار
          </p>
          <div className="flex flex-wrap items-baseline justify-end gap-x-1 gap-y-0 sm:justify-start sm:gap-x-1.5 md:justify-end">
            <span className="text-xl font-black text-foreground sm:text-3xl lg:text-4xl">
              {formatMarketPriceLabel(averagePrice)}
            </span>
            <span className="text-[10px] font-semibold text-muted-foreground sm:text-sm lg:text-base">
              تومان / کیلو
            </span>
          </div>
          {change && change.direction !== 'flat' ? (
            <div
              className={cn(
                'mt-1 inline-flex max-w-full items-center gap-0.5 rounded px-1 py-px text-[10px] font-bold leading-tight sm:mt-2 sm:gap-1 sm:rounded-md sm:px-2 sm:py-1 sm:text-sm',
                change.direction === 'up'
                  ? 'bg-green-500/10 text-green-600'
                  : 'bg-red-500/10 text-red-600'
              )}
            >
              {change.direction === 'up' ? (
                <TrendingUp className="size-3 shrink-0 sm:size-4" aria-hidden />
              ) : (
                <TrendingDown className="size-3 shrink-0 sm:size-4" aria-hidden />
              )}
              {change.percent.toLocaleString('fa-IR')}٪{' '}
              {change.direction === 'up' ? 'افزایش' : 'کاهش'} نسبت به ۳ روز قبل
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
