'use client';

import { MyListingDetailPageClient } from '@/features/listing-detail/components/my-listing-detail-page-client';

export default function MySellListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <MyListingDetailPageClient params={params} expectedType="SELL" />;
}
