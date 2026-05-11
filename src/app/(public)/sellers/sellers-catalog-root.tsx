'use client';

import type { MarketUsersCatalogQuery } from '@/features/market-users-catalog/lib/market-users-catalog-query';
import { MarketUsersCatalogClient } from '@/features/market-users-catalog/market-users-catalog-client';
import type { PublicMarketUser, PublicMarketUsersMeta } from '@/lib/public-market-users-fetch';

type Props = {
  users: PublicMarketUser[];
  meta: PublicMarketUsersMeta;
  query: MarketUsersCatalogQuery;
};

export function SellersCatalogRoot({ users, meta, query }: Props) {
  return <MarketUsersCatalogClient side="sellers" users={users} meta={meta} query={query} />;
}
