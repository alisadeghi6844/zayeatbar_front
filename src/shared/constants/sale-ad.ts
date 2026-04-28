import type { SelectOption } from '@/shared/ui/select';
import { type ListingPriceUnit, ListingQuantityUnit } from '@/types';

/** واحد مقدار آگهی (تن / کیلوگرم / عدد) — هم‌نام با enum بک‌اند */
export const LISTING_QUANTITY_UNIT_OPTIONS: SelectOption<ListingQuantityUnit>[] = [
  { value: ListingQuantityUnit.TON, label: 'تن' },
  { value: ListingQuantityUnit.KILOGRAM, label: 'کیلوگرم' },
  { value: ListingQuantityUnit.NUMBER, label: 'عدد' },
];

export const SALE_AD_STEPS: { id: number; label: string }[] = [
  { id: 1, label: 'اطلاعات پایه' },
  { id: 2, label: 'جزئیات و موقعیت' },
  { id: 3, label: 'قیمت و رسانه' },
];

/** حداکثر تعداد تصویر در یک آگهی (ثبت / ویرایش) */
export const SALE_AD_LISTING_IMAGES_MAX_COUNT = 10;

/** حداکثر مجموع حجم همهٔ تصاویر یک آگهی (بایت) — ۵ مگابایت */
export const SALE_AD_LISTING_IMAGES_MAX_TOTAL_BYTES = 5 * 1024 * 1024;

/** وقتی واحد مقدار تن یا کیلو است */
export const SALE_AD_PRICE_UNIT_OPTIONS_MASS: SelectOption<ListingPriceUnit>[] = [
  { value: 'TOMAN_PER_KILOGRAM', label: 'تومان به ازای هر کیلو گرم' },
  { value: 'TOMAN_PER_TON', label: 'تومان به ازای هر تن' },
  { value: 'DOLLAR_PER_TON', label: 'دلار به ازای هر تن' },
  { value: 'EURO_PER_TON', label: 'یورو به ازای هر تن' },
];

/** وقتی واحد مقدار «عدد» است — بدون «تومان به ازای هر کیلو» */
export const SALE_AD_PRICE_UNIT_OPTIONS_PER_COUNT: SelectOption<ListingPriceUnit>[] = [
  { value: 'TOMAN_PER_NUMBER', label: 'تومان به ازای هر عدد' },
  { value: 'DOLLAR_PER_NUMBER', label: 'دلار به ازای هر عدد' },
  { value: 'EURO_PER_NUMBER', label: 'یورو به ازای هر عدد' },
];

/** گزینه‌های دراپ‌داون واحد قیمت بر اساس واحد مقدار */
export function saleAdPriceUnitSelectOptions(
  quantityUnit: ListingQuantityUnit
): SelectOption<ListingPriceUnit>[] {
  return quantityUnit === ListingQuantityUnit.NUMBER
    ? SALE_AD_PRICE_UNIT_OPTIONS_PER_COUNT
    : SALE_AD_PRICE_UNIT_OPTIONS_MASS;
}

/** سازگاری با ایمپورت‌های قبلی — فقط حالت تن/کیلو */
export const SALE_AD_PRICE_UNIT_OPTIONS = SALE_AD_PRICE_UNIT_OPTIONS_MASS;

const PRICE_UNIT_LABEL_FA: Record<ListingPriceUnit, string> = {
  TOMAN_PER_KILOGRAM: 'تومان به ازای هر کیلو گرم',
  TOMAN_PER_TON: 'تومان به ازای هر تن',
  DOLLAR_PER_TON: 'دلار به ازای هر تن',
  EURO_PER_TON: 'یورو به ازای هر تن',
  TOMAN_PER_NUMBER: 'تومان به ازای هر عدد',
  DOLLAR_PER_NUMBER: 'دلار به ازای هر عدد',
  EURO_PER_NUMBER: 'یورو به ازای هر عدد',
};

/**
 * برچسب فارسی واحد قیمت.
 * اگر `quantityUnit` برابر «عدد» باشد، برای دادهٔ قدیمی با `*_PER_TON` / `*_PER_KILOGRAM` هم متن «به ازای هر عدد» برمی‌گردد.
 */
export function listingPriceUnitLabelFa(
  priceUnit: ListingPriceUnit,
  quantityUnit?: ListingQuantityUnit
): string {
  if (quantityUnit === ListingQuantityUnit.NUMBER) {
    if (
      priceUnit === 'TOMAN_PER_NUMBER' ||
      priceUnit === 'TOMAN_PER_TON' ||
      priceUnit === 'TOMAN_PER_KILOGRAM'
    ) {
      return PRICE_UNIT_LABEL_FA.TOMAN_PER_NUMBER;
    }
    if (priceUnit === 'DOLLAR_PER_NUMBER' || priceUnit === 'DOLLAR_PER_TON') {
      return PRICE_UNIT_LABEL_FA.DOLLAR_PER_NUMBER;
    }
    if (priceUnit === 'EURO_PER_NUMBER' || priceUnit === 'EURO_PER_TON') {
      return PRICE_UNIT_LABEL_FA.EURO_PER_NUMBER;
    }
  }
  return PRICE_UNIT_LABEL_FA[priceUnit] ?? String(priceUnit);
}

/** هم‌راستا کردن `priceUnit` ذخیره‌شده با واحد مقدار هنگام بار از API (فرم ثبت/ویرایش) */
export function normalizeListingPriceUnitForForm(
  quantityUnit: ListingQuantityUnit,
  raw: string | null | undefined
): ListingPriceUnit {
  const v = String(raw ?? '')
    .trim()
    .toUpperCase();

  if (quantityUnit === ListingQuantityUnit.NUMBER) {
    if (v === 'TOMAN_PER_NUMBER') return 'TOMAN_PER_NUMBER';
    if (v === 'DOLLAR_PER_NUMBER') return 'DOLLAR_PER_NUMBER';
    if (v === 'EURO_PER_NUMBER') return 'EURO_PER_NUMBER';
    if (v === 'TOMAN_PER_KILOGRAM' || v === 'TOMAN_PER_TON') return 'TOMAN_PER_NUMBER';
    if (v === 'DOLLAR_PER_TON') return 'DOLLAR_PER_NUMBER';
    if (v === 'EURO_PER_TON') return 'EURO_PER_NUMBER';
    return 'TOMAN_PER_NUMBER';
  }

  if (v === 'TOMAN_PER_NUMBER') return 'TOMAN_PER_TON';
  if (v === 'DOLLAR_PER_NUMBER') return 'DOLLAR_PER_TON';
  if (v === 'EURO_PER_NUMBER') return 'EURO_PER_TON';
  if (
    v === 'TOMAN_PER_KILOGRAM' ||
    v === 'TOMAN_PER_TON' ||
    v === 'DOLLAR_PER_TON' ||
    v === 'EURO_PER_TON'
  ) {
    return v as ListingPriceUnit;
  }
  return 'TOMAN_PER_TON';
}
