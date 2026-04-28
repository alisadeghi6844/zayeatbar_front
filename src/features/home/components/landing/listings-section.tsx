import { fetchPublicListings } from '@/lib/public-listings-fetch';
import { ListingsSectionClient } from './listings-section-client';

const HOME_LISTINGS_LIMIT = 10;
const HOME_LISTINGS_REVALIDATE_SECONDS = 120;

async function fetchHomeListingsByType(type: 'SELL' | 'BUY') {
  const params = new URLSearchParams();
  params.set('type', type);
  params.set('page', '1');
  params.set('limit', String(HOME_LISTINGS_LIMIT));
  params.set('showOnHomePage', 'true');
  return fetchPublicListings(params, {
    next: {
      revalidate: HOME_LISTINGS_REVALIDATE_SECONDS,
      tags: ['home-listings', `home-listings:${type.toLowerCase()}`],
    },
  });
}

export async function ListingsSection() {
  const [sell, buy] = await Promise.all([
    fetchHomeListingsByType('SELL'),
    fetchHomeListingsByType('BUY'),
  ]);
  return <ListingsSectionClient sellListings={sell.listings} buyListings={buy.listings} />;
}
