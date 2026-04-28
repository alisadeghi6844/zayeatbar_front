'use client';

import { AuthForm } from '@/features/auth/components/auth-form';
import { ListingDetailView } from '@/features/listing-detail/components/listing-detail-view';
import { ListingService } from '@/services/listing-service';
import { useAuthStore } from '@/store';
import type { Listing } from '@/types';
import { Modal, ModalContent } from '@/ui/modal';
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
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const fresh = await ListingService.getListingById(initialListing.id);
        if (!cancelled) {
          setListing(fresh);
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
      <Modal open={loginModalOpen} onOpenChange={setLoginModalOpen}>
        <ModalContent className="p-0 overflow-hidden max-w-[560px]" showCloseButton>
          <div className="border-b border-border px-6 py-4">
            <h3 className="text-base font-bold text-foreground">ورود به حساب کاربری</h3>
          </div>
          <div className="p-4 sm:p-5">
            <AuthForm mode="modal" onAuthenticated={() => setLoginModalOpen(false)} />
          </div>
        </ModalContent>
      </Modal>
    </>
  );
}
