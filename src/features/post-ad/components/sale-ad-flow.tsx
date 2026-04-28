'use client';

import { useSaleAdStore } from '@/features/post-ad/store/sale-ad-store';
import { postAdFlowPath } from '@/features/post-ad/utils/listing-ad-routes';
import { useListingById, useMyListingById } from '@/hooks';
import { NextLoading } from '@/shared/components/common/next-loading';
import type { ListingType } from '@/types';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { ListingAdTypeProvider } from './listing-ad-type-context';

const SaleAdStepOne = dynamic(
  () => import('./sale-ad-step-one').then((module) => module.SaleAdStepOne),
  {
    loading: () => <NextLoading title="در حال بارگذاری مرحله اول" />,
  }
);
const SaleAdStepTwo = dynamic(
  () => import('./sale-ad-step-two').then((module) => module.SaleAdStepTwo),
  {
    loading: () => <NextLoading title="در حال بارگذاری مرحله دوم" />,
  }
);
const SaleAdFinalizeStep = dynamic(
  () => import('./sale-ad-finalize-step').then((module) => module.SaleAdFinalizeStep),
  {
    loading: () => <NextLoading title="در حال بارگذاری مرحله نهایی" />,
  }
);

export function SaleAdFlow({ listingType = 'SELL' }: { listingType?: ListingType }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const listingId = searchParams.get('listingId') ?? undefined;
  const editParam = searchParams.get('edit');
  const isEditMode = editParam === '1' || editParam === 'true';

  const requestedStep = Number(searchParams.get('step') ?? '1');
  const hydratedListingIdRef = useRef<string | null>(null);

  const { data: myListing, isLoading: isMyListingLoading } = useMyListingById(
    isEditMode ? listingId : undefined
  );
  const { data: publicListing, isLoading: isPublicListingLoading } = useListingById(
    !isEditMode ? listingId : undefined
  );

  const listing = isEditMode ? myListing : publicListing;
  const isListingLoading = isEditMode ? isMyListingLoading : isPublicListingLoading;

  const { currentStep, goToNextStep, goToPreviousStep, setStep, hydrateFromListing, reset } =
    useSaleAdStore();

  const syncQueryToUrl = useCallback(
    (nextStep: number) => {
      const params = new URLSearchParams();
      params.set('step', String(nextStep));
      if (listingId) params.set('listingId', listingId);
      if (isEditMode) params.set('edit', '1');
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, listingId, isEditMode]
  );

  useEffect(() => {
    setStep(Number.isNaN(requestedStep) ? 1 : requestedStep);
  }, [requestedStep, setStep]);

  useEffect(() => {
    if (listingId) return;
    hydratedListingIdRef.current = null;
    reset();
  }, [listingId, reset]);

  useEffect(() => {
    if (!listingId || !listing || hydratedListingIdRef.current === listing.id) return;
    if (listing.type !== listingType) return;
    hydrateFromListing(listing);
    hydratedListingIdRef.current = listing.id;
  }, [listingId, listing, hydrateFromListing, listingType]);

  useEffect(() => {
    if (!listingId || !listing) return;
    if (listing.type !== listingType) {
      const target = postAdFlowPath(listing.type);
      router.replace(`${target}?${searchParams.toString()}`);
    }
  }, [listingId, listing, listingType, router, searchParams]);

  const handleNext = () => {
    goToNextStep();
    const step = useSaleAdStore.getState().currentStep;
    syncQueryToUrl(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevious = () => {
    goToPreviousStep();
    const step = useSaleAdStore.getState().currentStep;
    syncQueryToUrl(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (listingId && isListingLoading) {
    return <NextLoading title="در حال بارگذاری اطلاعات آگهی" />;
  }

  const flowBody =
    currentStep === 1 ? (
      <SaleAdStepOne onNext={handleNext} />
    ) : currentStep === 2 ? (
      <SaleAdStepTwo onNext={handleNext} onPrevious={handlePrevious} />
    ) : (
      <SaleAdFinalizeStep onPrevious={handlePrevious} />
    );

  return <ListingAdTypeProvider value={listingType}>{flowBody}</ListingAdTypeProvider>;
}
