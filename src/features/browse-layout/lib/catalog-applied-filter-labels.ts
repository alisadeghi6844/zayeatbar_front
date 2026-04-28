import type { CatalogQuery } from '@/features/browse-layout/lib/catalog-query';

/** متن بج «دسته‌بندی» از روی کوئری نرمال‌شده */
export function catalogAppliedCategoryChipLabel(q: CatalogQuery): string {
  const n = q.categoryName?.trim();
  return n ? `دسته‌بندی: ${n}` : 'دسته‌بندی';
}

/** متن بج استان */
export function catalogAppliedProvinceChipLabel(q: CatalogQuery): string {
  const n = q.provinceName?.trim();
  return n ? `استان: ${n}` : `استان: ${q.province ?? ''}`;
}

/** متن بج شهر */
export function catalogAppliedCityChipLabel(q: CatalogQuery): string {
  const n = q.cityName?.trim();
  return n ? `شهر: ${n}` : `شهر: ${q.city ?? ''}`;
}
