import { ROUTES } from '@/constants';
import { marketProfileDisplayName } from '@/features/market-user-profile/lib/profile-display';
import { PublicMarketUserProfileWithHydration } from '@/features/market-user-profile/public-market-user-profile-with-hydration';
import { fetchPublicListings } from '@/lib/public-listings-fetch';
import {
  fetchPublicMarketUserProfileCached,
  scrubMarketProfileForPublicCache,
} from '@/lib/public-market-users-fetch';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: rawId } = await params;
  const id = rawId.trim();
  if (!id) {
    return { title: 'کاربر یافت نشد | بازار ضایعات' };
  }
  const profile = await fetchPublicMarketUserProfileCached(id);
  if (!profile) {
    return { title: 'کاربر یافت نشد | بازار ضایعات' };
  }
  const name = marketProfileDisplayName(profile) || 'کاربر';
  const path = ROUTES.MARKET_USER_PROFILE(id);
  return {
    title: `${name} | پروفایل`,
    description: `پروفایل عمومی، آگهی‌ها و اطلاعات تماسِ ${name} در بازار.`,
    alternates: { canonical: path },
  };
}

export default async function MarketUserPublicProfilePage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = rawId.trim();
  if (!id) notFound();

  const profileRaw = await fetchPublicMarketUserProfileCached(id);
  if (!profileRaw) notFound();

  const profile = scrubMarketProfileForPublicCache(profileRaw);

  const listingParams = new URLSearchParams();
  listingParams.set('page', '1');
  listingParams.set('limit', '20');
  listingParams.set('sort', 'NEWEST');
  listingParams.set('ownerId', id);

  const { listings, meta } = await fetchPublicListings(listingParams);

  return (
    <PublicMarketUserProfileWithHydration
      key={id}
      initialUser={profile}
      initialListings={listings}
      listingsMeta={meta}
    />
  );
}
