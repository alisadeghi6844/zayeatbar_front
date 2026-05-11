'use client';

import type { MarketUsersCatalogQuery } from '@/features/market-users-catalog/lib/market-users-catalog-query';
import { MarketUsersCatalogClient } from '@/features/market-users-catalog/market-users-catalog-client';
import type { PublicMarketUser, PublicMarketUsersMeta } from '@/lib/public-market-users-fetch';

type Props = {
  users: PublicMarketUser[];
  meta: PublicMarketUsersMeta;
  query: MarketUsersCatalogQuery;
};

export function BuyersCatalogRoot({ users, meta, query }: Props) {
  return <MarketUsersCatalogClient side="buyers" users={users} meta={meta} query={query} />;
}
