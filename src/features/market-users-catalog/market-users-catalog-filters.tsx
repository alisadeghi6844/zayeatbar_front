'use client';

import {
  BrowseCatalogFiltersAside,
  BrowseFilterSection,
  BrowseFilterStack,
  CatalogRadioLink,
} from '@/features/browse-layout';
import { ListingsCatalogSidebarFooter } from '@/features/browse-layout/listings-catalog-sidebar-footer';
import {
  type MarketUsersCatalogQuery,
  marketUsersCatalogFilterHref,
} from '@/features/market-users-catalog/lib/market-users-catalog-query';
import type { MarketUserSide } from '@/lib/public-market-users-fetch';
import { Input } from '@/ui/input';

type Props = {
  side: MarketUserSide;
  query: MarketUsersCatalogQuery;
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;
};

export function MarketUsersCatalogFilters({
  side,
  query,
  searchDraft,
  onSearchDraftChange,
}: Props) {
  const href = (patch: Partial<MarketUsersCatalogQuery>) =>
    marketUsersCatalogFilterHref(side, query, patch);

  return (
    <BrowseCatalogFiltersAside
      clearHref={side === 'buyers' ? '/buyers' : '/sellers'}
      sidebarFooter={<ListingsCatalogSidebarFooter />}
    >
      <BrowseFilterSection title="جستجو">
        <Input
          value={searchDraft}
          onChange={(e) => onSearchDraftChange(e.target.value)}
          placeholder="نام، نام خانوادگی یا شرکت"
          className="h-[36px] text-[13px]"
        />
      </BrowseFilterSection>

      <BrowseFilterSection title="نوع کاربر">
        <BrowseFilterStack>
          <CatalogRadioLink
            href={href({ userType: undefined, page: 1 })}
            label="همه"
            checked={!query.userType}
          />
          <CatalogRadioLink
            href={href({ userType: 'INDIVIDUAL', page: 1 })}
            label="حقیقی"
            checked={query.userType === 'INDIVIDUAL'}
          />
          <CatalogRadioLink
            href={href({ userType: 'COMPANY', page: 1 })}
            label="حقوقی"
            checked={query.userType === 'COMPANY'}
          />
        </BrowseFilterStack>
      </BrowseFilterSection>
    </BrowseCatalogFiltersAside>
  );
}
