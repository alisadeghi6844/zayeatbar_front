'use client';

import { ROUTES } from '@/constants';
import { LoginModal } from '@/features/auth/components/login-modal';
import { ListingDetailView } from '@/features/listing-detail/components/listing-detail-view';
import { useMyListingById } from '@/hooks/queries';
import { useAuthStore } from '@/store';
import type { ListingType } from '@/types';
import { Button } from '@/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useState } from 'react';

function myListingDetailPath(listing: { id: string; type: ListingType }) {
  return listing.type === 'SELL'
    ? ROUTES.DASHBOARD_MY_LISTING_SELL_DETAIL(listing.id)
    : ROUTES.DASHBOARD_MY_LISTING_BUY_DETAIL(listing.id);
}

export function MyListingDetailPageClient({
  params,
  expectedType,
}: {
  params: Promise<{ id: string }>;
  expectedType: ListingType;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: listing, isPending, isError } = useMyListingById(id);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const verificationLevel = useAuthStore((s) => s.user?.verificationLevel);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const listHref =
    expectedType === 'SELL'
      ? `${ROUTES.DASHBOARD_LISTINGS}/sell`
      : `${ROUTES.DASHBOARD_LISTINGS}/buy`;

  useEffect(() => {
    if (!listing || listing.type === expectedType) return;
    router.replace(myListingDetailPath(listing));
  }, [listing, expectedType, router]);

  if (isPending) {
    return (
      <div className="flex justify-center py-24">
        <div className="size-10 animate-spin rounded-full border-2 border-primary border-b-transparent" />
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-16 text-center">
        <p className="text-lg font-bold text-foreground">آگهی یافت نشد یا دسترسی ندارید.</p>
        <Button asChild variant="outline">
          <Link href={listHref}>بازگشت به لیست آگهی‌ها</Link>
        </Button>
      </div>
    );
  }

  if (listing.type !== expectedType) {
    return (
      <div className="flex justify-center py-24">
        <div className="size-10 animate-spin rounded-full border-2 border-primary border-b-transparent" />
      </div>
    );
  }

  const redirectPath = myListingDetailPath(listing);

  return (
    <>
      <ListingDetailView
        listing={listing}
        isAuthenticated={isAuthenticated}
        verificationLevel={verificationLevel}
        loginRedirectPath={redirectPath}
        onLoginClick={!isAuthenticated ? () => setLoginModalOpen(true) : undefined}
      />
      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </>
  );
}
