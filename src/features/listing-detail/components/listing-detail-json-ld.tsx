import { buildListingDetailJsonLd } from '@/features/listing-detail/lib/listing-detail-seo';
import type { Listing } from '@/types';

type ListingDetailJsonLdProps = {
  listing: Listing;
  pageUrl: string;
  siteUrl: string;
};

export function ListingDetailJsonLd({ listing, pageUrl, siteUrl }: ListingDetailJsonLdProps) {
  const json = buildListingDetailJsonLd(listing, pageUrl, siteUrl);
  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: خروجی سرور از API آگهی؛ JSON-LD استاندارد
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
  );
}
