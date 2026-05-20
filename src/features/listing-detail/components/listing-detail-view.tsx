import { ROUTES } from '@/constants';
import {
  formatListingPriceParts,
  formatListingRelativeTime,
  listingLocationLine,
  listingPrimaryImageUrl,
  listingTypeToCard,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import { listingOwnerDisplayName } from '@/features/listing-detail/lib/listing-owner-display';
import { MobileScreenHeader } from '@/shared/components/layout/mobile-screen-header';
import { type Listing, UserVerificationLevel } from '@/types';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/ui/modal';
import { useEffect, useState } from 'react';
import {
  listingDetailSpecRows,
  listingQuantityDisplay,
  listingSortedGalleryItems,
} from '../lib/listing-detail-mappers';
import { ListingCategoryBreadcrumb } from './listing-category-breadcrumb';
import { ListingContactPanel } from './listing-contact-panel';
import { ListingDetailDescription } from './listing-detail-description';
import { ListingDetailGallery } from './listing-detail-gallery';
import { ListingDetailHeader } from './listing-detail-header';
import { ListingDetailInfoPanel } from './listing-detail-info-panel';
import { ListingDetailShareButton } from './listing-detail-share-button';
import { ListingDetailSidebar } from './listing-detail-sidebar';

type ListingDetailViewProps = {
  listing: Listing;
  isAuthenticated?: boolean;
  onLoginClick?: () => void;
  verificationLevel?: UserVerificationLevel;
  /** بعد از ورود به این مسیر برگردانده می‌شود (پیش‌فرض: صفحهٔ عمومی تک‌آگهی) */
  loginRedirectPath?: string;
};

export function ListingDetailView({
  listing,
  isAuthenticated = false,
  onLoginClick,
  verificationLevel,
  loginRedirectPath: loginRedirectPathProp,
}: ListingDetailViewProps) {
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const owner = listing.owner ?? null;
  const loginRedirectPath = loginRedirectPathProp ?? ROUTES.LISTING_PUBLIC_DETAIL(listing.id);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    // eslint-disable-next-line no-console
    console.log('[ListingDetailView] listing data', listing);
  }, [listing]);

  const galleryItems = listingSortedGalleryItems(listing);
  const primary = listingPrimaryImageUrl(listing);

  const { main: priceMain, unitSuffix: priceUnitSuffix } = formatListingPriceParts(listing);
  const priceLine = priceUnitSuffix ? `${priceMain}\u00A0${priceUnitSuffix}` : priceMain;
  const priceHighlight = listing.priceType === 'FIXED';

  const relativeTime = formatListingRelativeTime(listing.createdAt);
  const { badgeLabel, listingKind } = listingTypeToCard(listing.type);
  const typeVariant = listingKind === 'buy' ? 'buy' : 'sale';
  const typeDisplay = listing.type === 'SELL' ? 'آگهی فروش' : badgeLabel;

  const categoryLine = (
    <ListingCategoryBreadcrumb listing={listing} className="text-sm max-sm:text-[13.5px]" />
  );
  const locationLine = listingLocationLine(listing);
  const mobileMetaLine = locationLine ? `${relativeTime} در ${locationLine}` : relativeTime;

  const specRows = listingDetailSpecRows(listing);

  const isBuyRequest = listing.type === 'BUY';
  const contactTitle = isBuyRequest ? 'اطلاعات تماس خریدار' : 'اطلاعات تماس ثبت‌کننده';
  const lockedContactBlurb = isBuyRequest
    ? 'برای مشاهدهٔ شماره تماس و اطلاعات خریدار، وارد حساب کاربری شوید '
    : 'برای مشاهدهٔ شماره تماس و اطلاعات ثبت‌کننده، وارد حساب کاربری شوید ';

  const sellerLine = owner ? listingOwnerDisplayName(owner, isBuyRequest) : '';
  const isLevel3Verified = verificationLevel === UserVerificationLevel.LEVEL_3_DOCUMENTS_UPLOADED;
  const sellerVerifiedLine = isLevel3Verified ? 'تایید شده' : '';
  const sellerVerifiedPositive = isLevel3Verified;

  const showPartyIdentityRow = isAuthenticated && Boolean(owner);
  const showPartyStatusRow = isAuthenticated && Boolean(owner) && isLevel3Verified;

  return (
    <div dir="rtl" className="overflow-x-hidden bg-background text-foreground">
      <div className="md:hidden">
        <MobileScreenHeader right={<ListingDetailShareButton title={listing.title} />} />

        <div className="px-4 pb-8 pt-[calc(3.5rem+1rem)]">
          <div className="max-sm:-mx-2">
            <ListingDetailGallery
              items={galleryItems}
              fallbackUrl={primary}
              title={listing.title}
            />
          </div>

          <h1 className="mt-2 text-balance text-xl font-extrabold leading-snug text-foreground max-sm:text-[19.5px]">
            {listing.title}
          </h1>

          <p className="mt-2 text-[13px] text-muted-foreground max-sm:text-[12.5px]">
            {mobileMetaLine}
          </p>

          <div className="mt-4">
            <ListingDetailInfoPanel
              categoryLine={categoryLine}
              priceLine={priceLine}
              priceHighlight={priceHighlight}
              quantityLine={listingQuantityDisplay(listing)}
              visitLine={locationLine}
              sellerLine={sellerLine}
              sellerVerifiedLine={sellerVerifiedLine}
              sellerVerifiedPositive={sellerVerifiedPositive}
              partyRole={isBuyRequest ? 'buyer' : 'seller'}
              showPartyIdentityRow={showPartyIdentityRow}
              showPartyStatusRow={showPartyStatusRow}
              specRows={specRows}
            />
          </div>

          {listing.description?.trim() ? (
            <div className="mt-5">
              <ListingDetailDescription text={listing.description.trim()} />
            </div>
          ) : null}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 p-3.5 pb-[calc(env(safe-area-inset-bottom)+14px)] backdrop-blur max-md:shadow-[0_-8px_28px_rgba(15,23,42,0.08)]">
          <Button
            type="button"
            className="h-12 w-full min-h-[52px] text-[15px] font-bold leading-tight sm:text-base"
            onClick={() => {
              if (!isAuthenticated) {
                onLoginClick?.();
                return;
              }
              setContactModalOpen(true);
            }}
          >
            اطلاعات تماس
          </Button>
        </div>

        <Modal open={contactModalOpen} onOpenChange={setContactModalOpen}>
          <ModalContent
            className="max-h-[92dvh] overflow-y-auto p-4 sm:p-5"
            aria-describedby={undefined}
          >
            <ModalHeader>
              <ModalTitle className="text-base max-sm:text-[15.5px]">اطلاعات تماس</ModalTitle>
            </ModalHeader>
            <ListingContactPanel
              contactTitle={contactTitle}
              phone={owner?.phone}
              email={owner?.email}
              isAuthenticated={isAuthenticated}
              lockedContactBlurbWhenAuth={lockedContactBlurb}
              loginRedirectPath={loginRedirectPath}
              onLoginClick={onLoginClick}
            />
          </ModalContent>
        </Modal>
      </div>

      <div className="hidden px-4 py-8 sm:px-6 md:block lg:py-10">
        <div className="mx-auto w-full max-w-[1280px]">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
            <Card className="border-border p-6 shadow-[0_4px_12px_rgba(15,23,42,0.04)] sm:p-6">
              <ListingDetailHeader
                title={listing.title}
                typeLabel={typeDisplay}
                typeVariant={typeVariant}
                relativeTime={relativeTime}
              />

              <div className="hero-split mb-6 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.28fr)] lg:gap-[14px]">
                <ListingDetailGallery
                  items={galleryItems}
                  fallbackUrl={primary}
                  title={listing.title}
                />
                <div className="flex min-w-0 flex-col gap-3">
                  <h1 className="text-balance text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
                    {listing.title}
                  </h1>
                  <ListingDetailInfoPanel
                    categoryLine={categoryLine}
                    priceLine={priceLine}
                    priceHighlight={priceHighlight}
                    quantityLine={listingQuantityDisplay(listing)}
                    visitLine={locationLine}
                    sellerLine={sellerLine}
                    sellerVerifiedLine={sellerVerifiedLine}
                    sellerVerifiedPositive={sellerVerifiedPositive}
                    partyRole={isBuyRequest ? 'buyer' : 'seller'}
                    showPartyIdentityRow={showPartyIdentityRow}
                    showPartyStatusRow={showPartyStatusRow}
                    specRows={specRows}
                  />
                </div>
              </div>

              {listing.description?.trim() ? (
                <ListingDetailDescription text={listing.description.trim()} />
              ) : null}
            </Card>

            <ListingDetailSidebar
              owner={owner}
              isBuyRequest={isBuyRequest}
              isAuthenticated={isAuthenticated}
              isLevel3Verified={isLevel3Verified}
              loginRedirectPath={loginRedirectPath}
              onLoginClick={onLoginClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
