import { ROUTES } from '@/constants';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PostAdSaleFinalizePage({
  searchParams,
}: {
  searchParams: Promise<{ listingId?: string; edit?: string }>;
}) {
  const { listingId, edit } = await searchParams;
  const query = new URLSearchParams();
  query.set('step', '3');
  if (listingId) query.set('listingId', listingId);
  if (edit === '1' || edit === 'true') query.set('edit', '1');

  return redirect(`${ROUTES.POST_AD_SALE}?${query.toString()}`);
}
