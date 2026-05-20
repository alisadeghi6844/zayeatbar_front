import { ROUTES } from '@/constants';
import {
  marketTrendLabel,
  resolvePriceDetailTrendChange,
} from '@/features/price-detail/lib/price-detail-display';
import { formatPriceToman } from '@/features/prices/lib/price-range-display';
import type { PublicPriceProductDetail } from '@/lib/public-prices-fetch';
import { Button } from '@/ui/button';
import { Calculator, Megaphone, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

type PriceDetailSidebarProps = {
  detail: PublicPriceProductDetail;
};

export function PriceDetailSidebar({ detail }: PriceDetailSidebarProps) {
  const change = resolvePriceDetailTrendChange(detail, 'retail');
  const trend = marketTrendLabel(change);

  return (
    <aside
      className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-full lg:sticky lg:top-[calc(6rem+20px)] lg:self-start"
      aria-label="جزئیات قیمت و ابزارهای مرتبط"
    >
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:rounded-2xl lg:rounded-3xl">
        <div className="border-b border-border/60 bg-secondary/40 px-3 py-2.5 sm:px-5 sm:py-3 lg:px-6 lg:py-4">
          <h2 className="text-sm font-bold text-foreground sm:text-base lg:text-lg">جزئیات قیمت</h2>
        </div>

        <div className="px-3 py-0.5 sm:px-5 lg:px-6">
          <DetailRow label="حداقل قیمت روز (خرده)">
            {detail.retailMin ? `${formatPriceToman(detail.retailMin)} تومان` : 'نامشخص'}
          </DetailRow>
          <DetailRow label="حداکثر قیمت روز (خرده)">
            {detail.retailMax ? `${formatPriceToman(detail.retailMax)} تومان` : 'نامشخص'}
          </DetailRow>
          <DetailRow label="حداقل قیمت روز (عمده)">
            {detail.wholesaleMin ? `${formatPriceToman(detail.wholesaleMin)} تومان` : 'نامشخص'}
          </DetailRow>
          <DetailRow label="حداکثر قیمت روز (عمده)">
            {detail.wholesaleMax ? `${formatPriceToman(detail.wholesaleMax)} تومان` : 'نامشخص'}
          </DetailRow>
          <DetailRow label="روند بازار">
            <span
              className={
                trend === 'صعودی'
                  ? 'text-green-600'
                  : trend === 'نزولی'
                    ? 'text-red-600'
                    : undefined
              }
            >
              {trend}
            </span>
          </DetailRow>
        </div>

        <div className="border-t border-border/60 bg-primary/5 px-3 py-3 sm:px-5 sm:py-4 lg:px-6 lg:py-5">
          <h2 className="mb-2.5 text-sm font-bold text-foreground sm:mb-3 sm:text-base lg:mb-4 lg:text-lg">
            ابزارهای مرتبط
          </h2>
          <div className="flex flex-col gap-2 sm:gap-2.5 lg:gap-3">
            <Button
              variant="outline"
              size="sm"
              className="h-9 w-full justify-center gap-1.5 text-xs sm:h-10 sm:gap-2 sm:text-sm"
              asChild
            >
              <Link href={ROUTES.SCRAP_PRICE_CALCULATOR}>
                <Calculator className="size-4 text-primary sm:size-[18px]" aria-hidden />
                محاسبه ارزش بار شما
              </Link>
            </Button>
            <Button
              size="sm"
              className="h-9 w-full justify-center gap-1.5 text-xs shadow-md shadow-primary/20 sm:h-10 sm:gap-2 sm:text-sm"
              asChild
            >
              <Link href={ROUTES.POST_AD_SALE}>
                <Megaphone className="size-4 sm:size-[18px]" aria-hidden />
                ثبت آگهی فروش این محصول (رایگان)
              </Link>
            </Button>
            <Button
              size="sm"
              className="h-9 w-full justify-center gap-1.5 text-xs shadow-md shadow-primary/20 sm:h-10 sm:gap-2 sm:text-sm"
              asChild
            >
              <Link href={ROUTES.POST_AD_BUY}>
                <ShoppingBag className="size-4 sm:size-[18px]" aria-hidden />
                ثبت آگهی خرید این محصول (رایگان)
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border/50 py-2 last:border-0 sm:gap-3 sm:py-2.5 lg:py-3">
      <span className="text-[11px] leading-snug text-muted-foreground sm:text-xs lg:text-sm">
        {label}
      </span>
      <span className="shrink-0 text-end text-[11px] font-bold text-foreground sm:text-xs lg:text-sm">
        {children}
      </span>
    </div>
  );
}
