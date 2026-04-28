import { fetchRelatedPublicListings } from '@/lib/public-listings-fetch';
import type { Listing } from '@/types';
import { RelatedListingsSlider } from './related-listings-slider';

const RELATED_LISTINGS_LIMIT = 8;
const RELATED_LISTINGS_REVALIDATE_SECONDS = 120;

export async function RelatedListingsSection({ listing }: { listing: Listing }) {
  const params = new URLSearchParams();
  params.set('page', '1');
  params.set('limit', String(RELATED_LISTINGS_LIMIT));

  const { listings } = await fetchRelatedPublicListings(listing.id, params, {
    next: {
      revalidate: RELATED_LISTINGS_REVALIDATE_SECONDS,
      tags: ['related-listings', `related-listings:${listing.id}`],
    },
  });

  const related = (listings ?? []).filter((x) => x?.id);

  return <RelatedListingsSlider listings={related} />;
}
