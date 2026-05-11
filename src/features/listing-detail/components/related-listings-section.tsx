import { fetchRelatedPublicListings } from '@/lib/public-listings-fetch';
import type { Listing } from '@/types';
import { RelatedListingsSlider } from './related-listings-slider';

const RELATED_LISTINGS_LIMIT = 8;

export async function RelatedListingsSection({ listing }: { listing: Listing }) {
  const params = new URLSearchParams();
  params.set('page', '1');
  params.set('limit', String(RELATED_LISTINGS_LIMIT));

  const { listings } = await fetchRelatedPublicListings(listing.id, params, { cache: 'no-store' });

  const related = (listings ?? []).filter((x) => x?.id);

  return <RelatedListingsSlider listings={related} />;
}
