'use client';

import { PriceDetailChartPanel } from '@/features/price-detail/components/price-detail-chart-panel';
import { PriceDetailChartPanelsSkeleton } from '@/features/price-detail/components/price-detail-skeleton';
import {
  type PriceChartPeriod,
  buildPriceChartSeriesFromTrendPoints,
  priceChartPeriodToApi,
} from '@/features/price-detail/lib/price-detail-display';
import {
  type PublicPriceTrendPoint,
  fetchPublicPriceProductTrend,
} from '@/lib/public-prices-fetch';
import { cn } from '@/utils';
import { Activity } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const PERIOD_OPTIONS: { id: PriceChartPeriod; label: string }[] = [
  { id: 'week', label: 'هفتگی' },
  { id: 'month', label: 'ماهانه' },
  { id: 'year', label: 'سالانه' },
];

type PriceDetailChartProps = {
  productId: string;
};

export function PriceDetailChart({ productId }: PriceDetailChartProps) {
  const [period, setPeriod] = useState<PriceChartPeriod>('month');
  const [loading, setLoading] = useState(true);
  const [trendPoints, setTrendPoints] = useState<PublicPriceTrendPoint[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const apiPeriod = priceChartPeriodToApi(period);
    fetchPublicPriceProductTrend(productId, apiPeriod)
      .then((trend) => {
        if (cancelled) return;
        setTrendPoints(trend?.points ?? []);
      })
      .catch(() => {
        if (!cancelled) setTrendPoints([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, period]);

  const retailData = useMemo(
    () => buildPriceChartSeriesFromTrendPoints(trendPoints, 'retail'),
    [trendPoints]
  );
  const wholesaleData = useMemo(
    () => buildPriceChartSeriesFromTrendPoints(trendPoints, 'wholesale'),
    [trendPoints]
  );

  return (
    <section className="space-y-4 sm:space-y-6" aria-labelledby="price-chart-heading">
      <header className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h2
          id="price-chart-heading"
          className="flex items-center gap-1.5 text-base font-bold text-foreground sm:gap-2 sm:text-xl"
        >
          <Activity className="size-5 text-primary sm:size-6" aria-hidden />
          روند تغییرات قیمت
        </h2>
        <div className="flex gap-1.5 sm:gap-2" role="tablist" aria-label="بازه نمودار">
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={period === option.id}
              onClick={() => setPeriod(option.id)}
              className={cn(
                'cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold transition-colors sm:rounded-lg sm:px-3 sm:text-sm',
                period === option.id
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <PriceDetailChartPanelsSkeleton />
      ) : (
        <>
          <PriceDetailChartPanel title="قیمت خرده" data={retailData} />
          <PriceDetailChartPanel title="قیمت عمده" data={wholesaleData} />
        </>
      )}
    </section>
  );
}
