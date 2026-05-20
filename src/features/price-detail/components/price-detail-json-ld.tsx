import { buildPriceDetailJsonLd } from '@/features/price-detail/lib/price-detail-seo';
import type { PublicPriceProductDetail } from '@/lib/public-prices-fetch';
import type { Listing } from '@/types';

type PriceDetailJsonLdProps = {
  detail: PublicPriceProductDetail;
  pageUrl: string;
  siteUrl: string;
  relatedListings?: Listing[];
};

export function PriceDetailJsonLd({
  detail,
  pageUrl,
  siteUrl,
  relatedListings = [],
}: PriceDetailJsonLdProps) {
  const json = buildPriceDetailJsonLd(detail, pageUrl, siteUrl, relatedListings);
  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD ساختاریافته از دادهٔ سرور
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
  );
}
