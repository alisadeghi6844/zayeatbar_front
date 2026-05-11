'use client';

import {
  type BlogCatalogQuery,
  blogCatalogFilterHref,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  type AppliedFilterChip,
  AppliedFilterChips,
} from '@/shared/components/common/applied-filter-chips';
import { useMemo } from 'react';

export function buildBlogAppliedFilterChips(query: BlogCatalogQuery): AppliedFilterChip[] {
  const chips: AppliedFilterChip[] = [];
  if (query.categoryId) {
    chips.push({
      id: 'category',
      label: query.categoryName?.trim() || 'دسته‌بندی',
      href: blogCatalogFilterHref(query, {
        categoryId: undefined,
        categoryName: undefined,
        page: 1,
      }),
      ariaRemove: 'حذف فیلتر دسته‌بندی',
    });
  }
  if (query.title?.trim()) {
    chips.push({
      id: 'title',
      label: `جستجو: ${query.title.trim()}`,
      href: blogCatalogFilterHref(query, { title: undefined, page: 1 }),
      ariaRemove: 'حذف فیلتر جستجو',
    });
  }
  if (query.sort !== 'NEWEST') {
    chips.push({
      id: 'sort',
      label: query.sort === 'OLDEST' ? 'قدیمی‌ترین' : 'جدیدترین',
      href: blogCatalogFilterHref(query, { sort: 'NEWEST', page: 1 }),
      ariaRemove: 'حذف فیلتر مرتب‌سازی',
    });
  }
  return chips;
}

export function BlogAppliedFilterChips({ query }: { query: BlogCatalogQuery }) {
  const chips = useMemo(() => buildBlogAppliedFilterChips(query), [query]);
  return <AppliedFilterChips chips={chips} />;
}
