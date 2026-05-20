import type { PublicPriceCategoryTable } from '@/lib/public-prices-fetch';

export type WeightUnit = 'kg' | 'ton';

export type CalculatorProductOption = {
  key: string;
  productName: string;
  categoryName: string;
  wholesaleMin: number | null;
  wholesaleMax: number | null;
  retailMin: number | null;
  retailMax: number | null;
};

export type ScrapPriceEstimate = {
  totalToman: number;
  pricePerKg: number;
  statusMessage: string;
};

export const WEIGHT_UNIT_OPTIONS: { value: WeightUnit; label: string }[] = [
  { value: 'kg', label: 'کیلوگرم' },
  { value: 'ton', label: 'تن' },
];

function averageRange(min: number | null, max: number | null): number | null {
  const values = [min, max].filter((v): v is number => typeof v === 'number' && v > 0);
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function mapPublicPricesToCalculatorProducts(
  groups: PublicPriceCategoryTable[]
): CalculatorProductOption[] {
  return groups.flatMap((group) =>
    group.rows.map((row) => ({
      key: row.key,
      productName: row.productName,
      categoryName: group.categoryName,
      wholesaleMin: row.wholesaleMin,
      wholesaleMax: row.wholesaleMax,
      retailMin: row.retailMin,
      retailMax: row.retailMax,
    }))
  );
}

export function weightToKilograms(weight: number, unit: WeightUnit): number {
  if (!Number.isFinite(weight) || weight <= 0) return 0;
  return unit === 'ton' ? weight * 1000 : weight;
}

export function computeScrapPriceEstimate(input: {
  retailMin: number | null;
  retailMax: number | null;
  weight: number;
  unit: WeightUnit;
}): ScrapPriceEstimate | null {
  const weightKg = weightToKilograms(input.weight, input.unit);
  if (weightKg <= 0) return null;

  const pricePerKg = averageRange(input.retailMin, input.retailMax);

  if (pricePerKg === null || pricePerKg <= 0) return null;

  const totalToman = Math.round(pricePerKg * weightKg);
  return {
    totalToman,
    pricePerKg,
    statusMessage: 'بر اساس میانگین نرخ خردهٔ به‌روز',
  };
}

export function formatCalculatorToman(value: number): string {
  return Math.round(value).toLocaleString('fa-IR');
}
