import { formatPriceToman } from '@/features/prices/lib/price-range-display';
import type {
  PublicPriceHistoryPoint,
  PublicPriceProductDetail,
  PublicPriceSideTrend,
  PublicPriceTrendPeriod,
  PublicPriceTrendPoint,
} from '@/lib/public-prices-fetch';
import {
  formatFaChartDateLabelInIran,
  formatFaChartYearMonthInIran,
  formatFaDateTimeInIran,
  parseApiDate,
  parseCivilIsoDateLabel,
} from '@/utils';

export type PriceChartPeriod = 'week' | 'month' | 'year';
export type PriceChartPriceType = 'retail' | 'wholesale';

export type PriceChartSeriesPoint = {
  date: string;
  value?: number;
  label: string;
};

export function priceChartPeriodToApi(period: PriceChartPeriod): PublicPriceTrendPeriod {
  if (period === 'week') return 'weekly';
  if (period === 'year') return 'yearly';
  return 'monthly';
}

function averageOfNullable(min: number | null, max: number | null): number | null {
  const values = [min, max].filter((v): v is number => typeof v === 'number' && v > 0);
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function pointValueByType(
  point: PublicPriceHistoryPoint,
  priceType: PriceChartPriceType
): number | null {
  const value = priceType === 'retail' ? point.retailPrice : point.wholesalePrice;
  return typeof value === 'number' && value > 0 ? value : null;
}

function periodStartMs(period: PriceChartPeriod): number {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  if (period === 'week') return now - 7 * day;
  if (period === 'month') return now - 30 * day;
  return now - 365 * day;
}

export function buildPriceChartSeries(
  history: PublicPriceHistoryPoint[],
  period: PriceChartPeriod,
  priceType: PriceChartPriceType
): PriceChartSeriesPoint[] {
  const startMs = periodStartMs(period);

  const mapPoint = (point: PublicPriceHistoryPoint) => {
    const value = pointValueByType(point, priceType);
    if (value === null) return null;
    const ms = new Date(point.date).getTime();
    if (Number.isNaN(ms)) return null;
    return { date: point.date, value, ms };
  };

  const filtered = history
    .map(mapPoint)
    .filter((item): item is { date: string; value: number; ms: number } => {
      if (item === null) return false;
      return item.ms >= startMs;
    });

  const points = filtered.length
    ? filtered
    : history
        .map(mapPoint)
        .filter((item): item is { date: string; value: number; ms: number } => item !== null);

  return points.map((point) => ({
    date: point.date,
    value: point.value,
    label: formatFaChartDateLabelInIran(point.date, ''),
  }));
}

export function resolveMarketAveragePrice(detail: PublicPriceProductDetail): number | null {
  const retailCurrent = detail.trend3Days?.retail?.currentPrice;
  if (typeof retailCurrent === 'number' && retailCurrent > 0) return retailCurrent;

  const fromRange = averageOfNullable(detail.retailMin, detail.retailMax);
  if (fromRange !== null) return fromRange;

  const historyValues = detail.history
    .map((point) => pointValueByType(point, 'retail'))
    .filter((value): value is number => value !== null);
  if (!historyValues.length) return null;
  return historyValues.at(-1) ?? null;
}

function readTrendPointPrice(
  point: PublicPriceTrendPoint,
  priceType: PriceChartPriceType
): number | null {
  const raw = priceType === 'retail' ? point.retailPrice : point.wholesalePrice;
  return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : null;
}

function formatTrendPointLabel(point: PublicPriceTrendPoint): string {
  const trimmed = point.label.trim();
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    return formatFaChartYearMonthInIran(trimmed, trimmed);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return formatFaChartDateLabelInIran(trimmed, trimmed);
  }
  const fallbackDate = point.priceRecordedAt || point.date;
  return formatFaChartDateLabelInIran(fallbackDate, trimmed || '—');
}

function resolveTrendPointSortKey(point: PublicPriceTrendPoint): number {
  const civil = parseCivilIsoDateLabel(point.label.trim());
  if (civil) return civil.getTime();
  const parsed = parseApiDate(point.date || point.priceRecordedAt);
  return parsed?.getTime() ?? 0;
}

export function buildPriceChartSeriesFromTrendPoints(
  points: PublicPriceTrendPoint[],
  priceType: PriceChartPriceType
): PriceChartSeriesPoint[] {
  const sorted = [...points].sort(
    (a, b) => resolveTrendPointSortKey(a) - resolveTrendPointSortKey(b)
  );

  return sorted.map((point) => {
    const value = readTrendPointPrice(point, priceType);
    return {
      date: point.priceRecordedAt || point.date || point.label,
      value: value ?? undefined,
      label: formatTrendPointLabel(point),
    };
  });
}

export function priceChangeFromTrend3Days(
  side: PublicPriceSideTrend | undefined
): { percent: number; direction: 'up' | 'down' | 'flat' } | null {
  if (!side) return null;
  if (side.direction === 'stable') return { percent: 0, direction: 'flat' };
  if (side.currentPrice === null || side.currentPrice <= 0) return null;

  return {
    percent: side.changePercent,
    direction: side.direction === 'up' ? 'up' : 'down',
  };
}

export function resolvePriceDetailTrendChange(
  detail: PublicPriceProductDetail,
  priceType: PriceChartPriceType = 'retail'
): { percent: number; direction: 'up' | 'down' | 'flat' } | null {
  const fromTrend =
    priceType === 'retail' ? detail.trend3Days?.retail : detail.trend3Days?.wholesale;
  const trendChange = priceChangeFromTrend3Days(fromTrend);
  if (trendChange) return trendChange;
  return priceChangeFromHistory(detail.history, priceType);
}

export function formatMarketPriceLabel(value: number | null): string {
  if (value === null || value <= 0) return 'نامشخص';
  return formatPriceToman(value);
}

export function priceChangeFromHistory(
  history: PublicPriceHistoryPoint[],
  priceType: PriceChartPriceType = 'retail'
): { percent: number; direction: 'up' | 'down' | 'flat' } | null {
  const values = history
    .map((point) => pointValueByType(point, priceType))
    .filter((value): value is number => value !== null);
  if (values.length < 2) return null;

  const previous = values.at(-2);
  const latest = values.at(-1);
  if (previous === undefined || latest === undefined || previous <= 0) return null;

  const delta = ((latest - previous) / previous) * 100;
  const rounded = Math.round(Math.abs(delta) * 10) / 10;
  if (rounded < 0.05) return { percent: 0, direction: 'flat' };

  return {
    percent: rounded,
    direction: delta > 0 ? 'up' : 'down',
  };
}

export function formatPriceDetailUpdatedAt(iso: string | null): string {
  if (!iso) return 'نامشخص';
  return formatFaDateTimeInIran(iso, 'نامشخص');
}

export function marketTrendLabel(change: ReturnType<typeof priceChangeFromHistory> | null): string {
  if (!change) return 'پایدار';
  if (change.direction === 'up') return 'صعودی';
  if (change.direction === 'down') return 'نزولی';
  return 'پایدار';
}

export function formatChartAxisPrice(value: number): string {
  return formatPriceToman(Math.round(value));
}
