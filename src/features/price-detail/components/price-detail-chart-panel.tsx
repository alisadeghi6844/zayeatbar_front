'use client';

import { formatChartAxisPrice } from '@/features/price-detail/lib/price-detail-display';
import type { PriceChartSeriesPoint } from '@/features/price-detail/lib/price-detail-display';
import { formatPriceToman } from '@/features/prices/lib/price-range-display';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const CHART_PRIMARY = 'hsl(var(--primary))';
const CHART_PRIMARY_MUTED = 'hsl(var(--primary) / 0.4)';

type PriceDetailChartPanelProps = {
  title: string;
  data: PriceChartSeriesPoint[];
  emptyMessage?: string;
};

type TooltipPayload = {
  value?: number;
  payload?: PriceChartSeriesPoint;
};

function ChartTooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  const value = payload[0]?.value;
  if (!point || typeof value !== 'number') return null;

  return (
    <div className="rounded-md bg-foreground px-2 py-1 text-xs font-bold text-background shadow-md">
      <p>{point.label}</p>
      <p>{formatPriceToman(value)} تومان</p>
    </div>
  );
}

export function PriceDetailChartPanel({
  title,
  data,
  emptyMessage = 'دادهٔ کافی برای نمایش نمودار در این بازه وجود ندارد.',
}: PriceDetailChartPanelProps) {
  const hasValues = data.some((point) => typeof point.value === 'number' && point.value > 0);

  if (!data.length || !hasValues) {
    return (
      <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:rounded-2xl sm:p-6 lg:rounded-3xl lg:p-8">
        <h3 className="mb-3 text-sm font-bold text-foreground sm:mb-4 sm:text-base lg:text-lg">
          {title}
        </h3>
        <p className="py-8 text-center text-xs text-muted-foreground sm:py-12 sm:text-sm">
          {emptyMessage}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:rounded-2xl sm:p-6 lg:rounded-3xl lg:p-8">
      <h3 className="mb-3 text-sm font-bold text-foreground sm:mb-4 sm:text-base lg:mb-6 lg:text-lg">
        {title}
      </h3>
      <div className="h-48 w-full sm:h-56 lg:h-64" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tickFormatter={formatChartAxisPrice}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip
              content={<ChartTooltipContent />}
              cursor={{ fill: 'hsl(var(--secondary) / 0.35)' }}
            />
            <Bar
              dataKey="value"
              fill={CHART_PRIMARY_MUTED}
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
              activeBar={{ fill: CHART_PRIMARY }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
