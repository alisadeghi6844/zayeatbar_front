import { ROUTES } from '@/constants';
import { BrowseFakeRadio } from '@/features/browse-layout';
import type { CatalogQuery } from '@/features/browse-layout/lib/catalog-query';
import {
  catalogPathWithQuery,
  mergeCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import Link from 'next/link';

export type HiddenField = { name: string; value: string };

export function catalogToHiddenFields(query: CatalogQuery, omit: Set<string>): HiddenField[] {
  const out: HiddenField[] = [];
  const add = (name: string, value: string | number | boolean | undefined) => {
    if (omit.has(name) || value === undefined || value === '') return;
    out.push({ name, value: String(value) });
  };
  add('type', query.type);
  add('priceType', query.priceType);
  add('categoryId', query.categoryId);
  add('categoryName', query.categoryName);
  add('province', query.province);
  add('provinceName', query.provinceName);
  add('city', query.city);
  add('cityName', query.cityName);
  add('title', query.title);
  add('unit', query.unit);
  add('priceUnit', query.priceUnit);
  add('currency', query.currency);
  if (query.isFeatured === true) add('isFeatured', true);
  if (query.isFeatured === false) add('isFeatured', false);
  if (query.minPrice != null) add('minPrice', query.minPrice);
  if (query.maxPrice != null) add('maxPrice', query.maxPrice);
  add('search', query.search);
  add('minMatchPercent', query.minMatchPercent);
  add('sort', query.sort);
  add('limit', query.limit);
  return out;
}

export function catalogFilterHref(query: CatalogQuery, patch: Partial<CatalogQuery>): string {
  return catalogPathWithQuery(ROUTES.LISTINGS, mergeCatalogQuery(query, { ...patch, page: 1 }));
}

export function CatalogRadioLink({
  href,
  label,
  checked,
}: {
  href: string;
  label: string;
  checked: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-5 w-full items-center justify-between gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="min-w-0 truncate">{label}</span>
      <BrowseFakeRadio checked={checked} />
    </Link>
  );
}
