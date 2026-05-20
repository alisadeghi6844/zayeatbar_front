import { formatPriceToman } from '@/features/prices/lib/price-range-display';

/** بازهٔ قیمت برای کارت‌ها — با خط تیره و واحد تومان */
export function formatPriceRangeCompact(min: number | null, max: number | null): string {
  const minValue = min === null ? 0 : Math.round(min);
  const maxValue = max === null ? 0 : Math.round(max);
  const hasMin = minValue > 0;
  const hasMax = maxValue > 0;

  if (!hasMin && !hasMax) return 'نامشخص';
  if (hasMin && hasMax) {
    if (minValue === maxValue) return `${formatPriceToman(minValue)} تومان`;
    return `${formatPriceToman(minValue)} - ${formatPriceToman(maxValue)} تومان`;
  }
  if (hasMin) return `${formatPriceToman(minValue)} تومان`;
  return `${formatPriceToman(maxValue)} تومان`;
}

export function formatProductCodeLabel(productKey: string): string {
  const trimmed = productKey.trim();
  if (!trimmed) return '—';
  const short = trimmed.length > 12 ? trimmed.slice(0, 12) : trimmed;
  return `PR-${short}`;
}
