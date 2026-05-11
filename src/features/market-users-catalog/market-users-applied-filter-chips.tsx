'use client';

import {
  type MarketUsersCatalogQuery,
  marketCatalogUserTypeLabelFa,
  marketUsersCatalogFilterHref,
} from '@/features/market-users-catalog/lib/market-users-catalog-query';
import type { MarketUserSide } from '@/lib/public-market-users-fetch';
import { X } from 'lucide-react';
import Link from 'next/link';

type Props = {
  side: MarketUserSide;
  query: MarketUsersCatalogQuery;
};

export function MarketUsersAppliedFilterChips({ side, query }: Props) {
  const chips: Array<{ key: string; label: string; href: string }> = [];

  if (query.search?.trim()) {
    chips.push({
      key: 'search',
      label: `جستجو: ${query.search.trim()}`,
      href: marketUsersCatalogFilterHref(side, query, { search: undefined, page: 1 }),
    });
  }

  if (query.userType) {
    chips.push({
      key: 'userType',
      label: `نوع: ${marketCatalogUserTypeLabelFa(query.userType)}`,
      href: marketUsersCatalogFilterHref(side, query, { userType: undefined, page: 1 }),
    });
  }

  if (!chips.length) return null;

  return (
    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
      {chips.map((c) => (
        <Link
          key={c.key}
          href={c.href}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-border/80 bg-card px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted/60"
        >
          <span className="max-w-[160px] truncate">{c.label}</span>
          <X className="h-3.5 w-3.5" />
        </Link>
      ))}
    </div>
  );
}
