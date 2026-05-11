'use client';

import { LoginModal } from '@/features/auth/components/login-modal';
import { PublicMarketUserProfileView } from '@/features/market-user-profile/public-market-user-profile-view';
import type { PublicMarketUserProfile } from '@/lib/public-market-users-fetch';
import { UserCatalogService } from '@/services';
import { useAuthStore } from '@/store';
import type { Listing, PublicListingsMeta } from '@/types';
import { useEffect, useRef, useState } from 'react';

type PublicMarketUserProfileWithHydrationProps = {
  initialUser: PublicMarketUserProfile;
  initialListings: Listing[];
  listingsMeta: PublicListingsMeta;
};

/**
 * مانند جزئیات آگهی: RSC کش بدون تماس؛ با Bearer کلایnti پروفایل تازه می‌شود.
 */
export function PublicMarketUserProfileWithHydration({
  initialUser,
  initialListings,
  listingsMeta,
}: PublicMarketUserProfileWithHydrationProps) {
  const [user, setUser] = useState(initialUser);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const baselineRef = useRef(initialUser);
  baselineRef.current = initialUser;

  useEffect(() => {
    if (!isAuthenticated) {
      setUser(baselineRef.current);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const fresh = await UserCatalogService.getPublicProfile(baselineRef.current.id);
        if (!cancelled && fresh) {
          setUser((prev) => ({ ...prev, ...fresh }));
        }
      } catch {
        /* نگه‌داشتن initialUser */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const onLoginClick = !isAuthenticated ? () => setLoginModalOpen(true) : undefined;

  return (
    <>
      <PublicMarketUserProfileView
        user={user}
        listings={initialListings}
        listingsMeta={listingsMeta}
        isAuthenticated={isAuthenticated}
        onLoginClick={onLoginClick}
      />

      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </>
  );
}
