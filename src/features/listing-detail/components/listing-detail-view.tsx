import { ROUTES } from '@/constants';
import {
  formatListingPriceParts,
  formatListingRelativeTime,
  listingLocationLine,
  listingPrimaryImageUrl,
  listingTypeToCard,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import { listingOwnerDisplayName } from '@/features/listing-detail/lib/listing-owner-display';
import { type Listing, UserVerificationLevel } from '@/types';
import { Card } from '@/ui/card';
import {
  listingDetailSpecRows,
  listingQuantityDisplay,
  listingSortedGalleryItems,
} from '../lib/listing-detail-mappers';
import { ListingDetailDescription } from './listing-detail-description';
import { ListingDetailGallery } from './listing-detail-gallery';
import { ListingDetailHeader } from './listing-detail-header';
import { ListingDetailInfoPanel } from './listing-detail-info-panel';
import { ListingDetailSidebar } from './listing-detail-sidebar';

type ListingDetailViewProps = {
  listing: Listing;
  isAuthenticated?: boolean;
  onLoginClick?: () => void;
  verificationLevel?: UserVerificationLevel;
};

export function ListingDetailView({
  listing,
  isAuthenticated = false,
  onLoginClick,
  verificationLevel,
}: ListingDetailViewProps) {
  const owner = listing.owner ?? null;

  const galleryItems = listingSortedGalleryItems(listing);
  const primary = listingPrimaryImageUrl(listing);

  const { main: priceMain, unitSuffix: priceUnitSuffix } = formatListingPriceParts(listing);
  const priceLine = priceUnitSuffix ? `${priceMain}\u00A0${priceUnitSuffix}` : priceMain;
  const priceHighlight = listing.priceType === 'FIXED';

  const relativeTime = formatListingRelativeTime(listing.createdAt);
  const { badgeLabel, listingKind } = listingTypeToCard(listing.type);
  const typeVariant = listingKind === 'buy' ? 'buy' : 'sale';
  const typeDisplay = listing.type === 'SELL' ? 'آگهی فروش' : badgeLabel;

  const categoryLine = listing.category?.name?.trim() || '—';

  const specRows = listingDetailSpecRows(listing);

  const isBuyRequest = listing.type === 'BUY';

  const sellerLine = owner ? listingOwnerDisplayName(owner, isBuyRequest) : '';
  const isLevel3Verified = verificationLevel === UserVerificationLevel.LEVEL_3_DOCUMENTS_UPLOADED;
  const sellerVerifiedLine = isLevel3Verified ? 'تایید شده' : '';
  const sellerVerifiedPositive = isLevel3Verified;

  const showPartyIdentityRow = isAuthenticated && Boolean(owner);
  const showPartyStatusRow = isAuthenticated && Boolean(owner) && isLevel3Verified;

  return (
    <div
      dir="rtl"
      className="overflow-x-hidden bg-background px-4 py-8 text-foreground sm:px-6 lg:py-10"
    >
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
                  visitLine={listingLocationLine(listing)}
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
            loginRedirectPath={ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}
            onLoginClick={onLoginClick}
          />
        </div>
      </div>
    </div>
  );
}
