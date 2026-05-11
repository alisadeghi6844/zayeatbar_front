'use client';

import {
  catalogAppliedCategoryChipLabel,
  catalogAppliedCityChipLabel,
  catalogAppliedProvinceChipLabel,
} from '@/features/browse-layout/lib/catalog-applied-filter-labels';
import { catalogFilterHref } from '@/features/browse-layout/lib/catalog-filter-url';
import {
  type CatalogQuery,
  catalogListingSortLabelFa,
} from '@/features/browse-layout/lib/catalog-query';
import {
  type AppliedFilterChip,
  AppliedFilterChips,
} from '@/shared/components/common/applied-filter-chips';
import { listingPriceUnitLabelFa } from '@/shared/constants/sale-ad';
import { useMemo } from 'react';

type Chip = AppliedFilterChip;
type BuildChipsOptions = {
  includeSort?: boolean;
};

function priceTypeLabel(v: NonNullable<CatalogQuery['priceType']>) {
  switch (v) {
    case 'FIXED':
      return 'مقطوع';
    case 'NEGOTIABLE':
      return 'توافقی';
    case 'BARTER':
      return 'معاوضه';
    default:
      return v;
  }
}

export function buildListingsAppliedFilterChips(
  query: CatalogQuery,
  options: BuildChipsOptions = {}
): Chip[] {
  const { includeSort = true } = options;
  const chips: Chip[] = [];
  const q = query;

  if (q.type != null) {
    const label = q.type === 'SELL' ? 'فروش' : q.type === 'BUY' ? 'درخواست خرید' : q.type;
    chips.push({
      id: 'type',
      label: `نوع: ${label}`,
      href: catalogFilterHref(q, { type: undefined }),
      ariaRemove: 'حذف فیلتر نوع آگهی',
    });
  }

  if (q.priceType != null) {
    chips.push({
      id: 'priceType',
      label: `قیمت: ${priceTypeLabel(q.priceType)}`,
      href: catalogFilterHref(q, { priceType: undefined }),
      ariaRemove: 'حذف فیلتر نوع قیمت',
    });
  }

  if (q.categoryId != null && q.categoryId !== '') {
    chips.push({
      id: 'categoryId',
      label: catalogAppliedCategoryChipLabel(q),
      href: catalogFilterHref(q, { categoryId: undefined }),
      ariaRemove: 'حذف فیلتر دسته‌بندی',
    });
  }

  if (q.province != null && q.province !== '') {
    chips.push({
      id: 'province',
      label: catalogAppliedProvinceChipLabel(q),
      href: catalogFilterHref(q, { province: undefined, city: undefined }),
      ariaRemove: 'حذف فیلتر استان و شهر',
    });
  }

  if (q.city != null && q.city !== '') {
    chips.push({
      id: 'city',
      label: catalogAppliedCityChipLabel(q),
      href: catalogFilterHref(q, { city: undefined }),
      ariaRemove: 'حذف فیلتر شهر',
    });
  }

  if (q.isFeatured === true) {
    chips.push({
      id: 'isFeatured-true',
      label: 'فقط ویژه',
      href: catalogFilterHref(q, { isFeatured: undefined }),
      ariaRemove: 'حذف فیلتر ویژه',
    });
  } else if (q.isFeatured === false) {
    chips.push({
      id: 'isFeatured-false',
      label: 'فقط غیرویژه',
      href: catalogFilterHref(q, { isFeatured: undefined }),
      ariaRemove: 'حذف فیلتر غیرویژه',
    });
  }

  if (q.search) {
    chips.push({
      id: 'search',
      label: `جستجو: ${q.search}`,
      href: catalogFilterHref(q, { search: undefined }),
      ariaRemove: 'حذف عبارت جستجو',
    });
  }

  if (q.minPrice != null) {
    chips.push({
      id: 'minPrice',
      label: `از ${q.minPrice.toLocaleString('fa-IR')} تومان`,
      href: catalogFilterHref(q, { minPrice: undefined }),
      ariaRemove: 'حذف حداقل قیمت',
    });
  }

  if (q.maxPrice != null) {
    chips.push({
      id: 'maxPrice',
      label: `تا ${q.maxPrice.toLocaleString('fa-IR')} تومان`,
      href: catalogFilterHref(q, { maxPrice: undefined }),
      ariaRemove: 'حذف حداکثر قیمت',
    });
  }

  if (q.unit != null) {
    chips.push({
      id: 'unit',
      label: `واحد: ${q.unit}`,
      href: catalogFilterHref(q, { unit: undefined }),
      ariaRemove: 'حذف فیلتر واحد',
    });
  }

  if (q.priceUnit != null) {
    chips.push({
      id: 'priceUnit',
      label: `واحد قیمت: ${listingPriceUnitLabelFa(q.priceUnit)}`,
      href: catalogFilterHref(q, { priceUnit: undefined }),
      ariaRemove: 'حذف فیلتر واحد قیمت',
    });
  }

  if (includeSort && q.sort != null && q.sort !== 'NEWEST') {
    chips.push({
      id: 'sort',
      label: catalogListingSortLabelFa(q.sort),
      href: catalogFilterHref(q, { sort: 'NEWEST' }),
      ariaRemove: 'حذف مرتب‌سازی (بازگشت به جدیدترین)',
    });
  }

  if (q.currency != null && q.currency !== '') {
    chips.push({
      id: 'currency',
      label: `ارز: ${q.currency}`,
      href: catalogFilterHref(q, { currency: undefined }),
      ariaRemove: 'حذف فیلتر ارز',
    });
  }

  return chips;
}

/** بج‌های فیلتر اعمال‌شده در URL (به‌جز عنوان جستجو). */
export function ListingsAppliedFilterChips({ query }: { query: CatalogQuery }) {
  const chips = useMemo(() => buildListingsAppliedFilterChips(query), [query]);
  return <AppliedFilterChips chips={chips} />;
}
