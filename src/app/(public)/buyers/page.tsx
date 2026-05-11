import { BuyersCatalogRoot } from '@/app/(public)/buyers/buyers-catalog-root';
import { ROUTES } from '@/constants';
import {
  marketUsersCatalogQueryToApiParams,
  parseMarketUsersCatalogQuery,
} from '@/features/market-users-catalog/lib/market-users-catalog-query';
import { fetchPublicMarketUsers } from '@/lib/public-market-users-fetch';
import { resolveAccessTokenFromCookies } from '@/lib/public-market-users-fetch.server';
import type { Metadata } from 'next';
import { connection } from 'next/server';

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'خریداران | بازار ضایعات',
    description: 'لیست خریداران بازار ضایعات',
    alternates: { canonical: ROUTES.BUYERS },
  };
}

export default async function BuyersPage({ searchParams }: PageProps) {
  await connection();
  const raw = await searchParams;
  const query = parseMarketUsersCatalogQuery(raw);
  const apiParams = marketUsersCatalogQueryToApiParams({ ...query, page: 1 });
  const token = await resolveAccessTokenFromCookies();
  const { users, meta } = await fetchPublicMarketUsers('buyers', apiParams, undefined, token);
  return <BuyersCatalogRoot users={users} meta={meta} query={{ ...query, page: 1 }} />;
}
