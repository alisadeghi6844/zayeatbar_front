import { fetchPublicListings } from '@/lib/public-listings-fetch';
import { ListingsSectionClient } from './listings-section-client';

const HOME_LISTINGS_LIMIT = 10;

async function fetchHomeListingsByType(type: 'SELL' | 'BUY') {
  const params = new URLSearchParams();
  params.set('type', type);
  params.set('page', '1');
  params.set('limit', String(HOME_LISTINGS_LIMIT));
  params.set('showOnHomePage', 'true');
  return fetchPublicListings(params, { cache: 'no-store' });
}

export async function ListingsSection() {
  const [sell, buy] = await Promise.all([
    fetchHomeListingsByType('SELL'),
    fetchHomeListingsByType('BUY'),
  ]);
  return <ListingsSectionClient sellListings={sell.listings} buyListings={buy.listings} />;
}
