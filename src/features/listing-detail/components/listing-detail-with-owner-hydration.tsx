'use client';

import { LoginModal } from '@/features/auth/components/login-modal';
import { ListingDetailView } from '@/features/listing-detail/components/listing-detail-view';
import { ListingService } from '@/services/listing-service';
import { useAuthStore } from '@/store';
import type { Listing } from '@/types';
import { useEffect, useState } from 'react';

type ListingDetailWithOwnerHydrationProps = {
  initialListing: Listing;
};

/**
 * RSC با `fetchPublicListingByIdCached` بدون `owner` کش می‌شود؛
 * برای کاربر لاگین، همان endpoint با Bearer از کلاینت صدا زده می‌شود تا `owner` بیاید.
 */
export function ListingDetailWithOwnerHydration({
  initialListing,
}: ListingDetailWithOwnerHydrationProps) {
  const [listing, setListing] = useState(initialListing);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const verificationLevel = useAuthStore((s) => s.user?.verificationLevel);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    // eslint-disable-next-line no-console
    console.log('[ListingDetail] initialListing', {
      id: initialListing.id,
      title: initialListing.title,
      type: initialListing.type,
      priceType: initialListing.priceType,
      createdAt: initialListing.createdAt,
      category: initialListing.category?.name,
      location: {
        province: initialListing.provinceName ?? initialListing.province,
        city: initialListing.cityName ?? initialListing.city,
      },
      hasOwner: Boolean(initialListing.owner),
      mediaCount: (initialListing.media ?? []).length,
    });
  }, [initialListing]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const fresh = await ListingService.getListingById(initialListing.id);
        if (!cancelled) {
          setListing(fresh);
          if (process.env.NODE_ENV !== 'production') {
            // eslint-disable-next-line no-console
            console.log('[ListingDetail] freshListing (authed)', {
              id: fresh.id,
              hasOwner: Boolean(fresh.owner),
              owner: fresh.owner
                ? {
                    id: fresh.owner.id,
                    firstName: fresh.owner.firstName,
                    lastName: fresh.owner.lastName,
                    companyName: fresh.owner.companyName,
                    phone: fresh.owner.phone,
                    email: fresh.owner.email,
                    province: fresh.owner.province,
                    city: fresh.owner.city,
                    isVerified: fresh.owner.isVerified,
                  }
                : null,
            });
          }
        }
      } catch {
        /* نگه داشتن initialListing */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, initialListing.id]);

  return (
    <>
      <ListingDetailView
        listing={listing}
        isAuthenticated={isAuthenticated}
        verificationLevel={verificationLevel}
        onLoginClick={!isAuthenticated ? () => setLoginModalOpen(true) : undefined}
      />
      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </>
  );
}
