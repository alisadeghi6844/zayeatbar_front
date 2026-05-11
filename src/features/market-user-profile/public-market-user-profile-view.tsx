'use client';

import { ROUTES } from '@/constants';
import { BrowseListingCard } from '@/features/browse-layout';
import {
  catalogPathWithQuery,
  mergeCatalogQuery,
  parseCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import {
  formatListingPriceParts,
  formatListingRelativeTime,
  listingLocationLine,
  listingPrimaryImageUrl,
  listingSubtitle,
  listingTypeToCard,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import { ListingContactPanel } from '@/features/listing-detail/components/listing-contact-panel';
import { ListingDetailShareButton } from '@/features/listing-detail/components/listing-detail-share-button';
import {
  formatMarketUserJoinMonthYear,
  marketProfileDisplayName,
  marketProfileLocationLine,
  marketProfileMarketSideBadge,
  marketProfileSubtitle,
} from '@/features/market-user-profile/lib/profile-display';
import { buildAvatarDisplayUrl } from '@/lib/build-avatar-display-url';
import type { PublicMarketUserProfile } from '@/lib/public-market-users-fetch';
import { Container } from '@/shared/components/layout/container';
import { MobileScreenHeader } from '@/shared/components/layout/mobile-screen-header';
import type { Listing, PublicListingsMeta } from '@/types';
import { Button } from '@/ui/button';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/ui/modal';
import { BadgeCheck, Flag, ShieldCheck, UserCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

/** فقط سطح ۳ اسنادی (هم‌نام enum بک‌اند). */
function isPublicProfileVerificationLevel3(level?: string | null): boolean {
  return String(level ?? '').trim() === 'LEVEL_3_DOCUMENTS_UPLOADED';
}

export type PublicMarketUserProfileViewProps = {
  user: PublicMarketUserProfile;
  listings: Listing[];
  listingsMeta: PublicListingsMeta;
  isAuthenticated: boolean;
  onLoginClick?: () => void;
};

export function PublicMarketUserProfileView({
  user,
  listings,
  listingsMeta,
  isAuthenticated,
  onLoginClick,
}: PublicMarketUserProfileViewProps) {
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const displayName = marketProfileDisplayName(user) || 'کاربر';
  const subtitle = marketProfileSubtitle(user);
  const location = marketProfileLocationLine(user);
  const joinLine = formatMarketUserJoinMonthYear(user.createdAt);
  const avatarUrl = buildAvatarDisplayUrl(user.avatar, user.avatarPath);
  const path = ROUTES.MARKET_USER_PROFILE(user.id);
  const lockedAuthBlurb = 'برای مشاهدهٔ شماره تماس و اطلاعات این کاربر، وارد حساب کاربری شوید ';

  const level3 = isPublicProfileVerificationLevel3(user.verificationLevel);
  const showTrustedSellerBadge =
    level3 && (user.marketSide === 'SELLER' || user.marketSide === 'BOTH');
  const marketSideBadge = marketProfileMarketSideBadge(user.marketSide);

  const activeCount =
    typeof listingsMeta.total === 'number' && listingsMeta.total >= 0
      ? listingsMeta.total
      : (user.activeListingsCount ?? listings.length ?? 0);

  const listingsBrowseHref = catalogPathWithQuery(
    ROUTES.LISTINGS,
    mergeCatalogQuery(parseCatalogQuery({}), { ownerId: user.id, page: 1 })
  );
  const showViewAllLink =
    listingsMeta.hasNext ||
    (typeof listingsMeta.total === 'number' && listings.length < listingsMeta.total);

  const aboutTextTrimmed =
    (typeof user.description === 'string' ? user.description.trim() : '') ||
    (typeof user.bio === 'string' ? user.bio.trim() : '') ||
    '';
  const activityTags =
    user.businessCategoryIds && user.businessCategoryIds.length > 0
      ? user.businessCategoryIds.map((c) => ({
          key: c.id,
          label: c.name.trim(),
        }))
      : (user.businessTags ?? [])
          .map((t) => ({ key: t, label: String(t).trim() }))
          .filter((item) => item.label.length > 0);

  const contactPanel = (
    <ListingContactPanel
      contactTitle="اطلاعات تماس کاربر"
      phone={user.phone}
      email={user.email}
      isAuthenticated={isAuthenticated}
      lockedContactBlurbWhenAuth={lockedAuthBlurb}
      loginRedirectPath={path}
      onLoginClick={onLoginClick}
    />
  );

  const profileBadgeBlock =
    marketSideBadge || level3 ? (
      <div className="mb-3 flex flex-wrap justify-center gap-1.5">
        {marketSideBadge ? (
          <span
            className={`inline-flex items-center gap-1.5 ${marketSideBadge.className}`}
            dir="rtl"
          >
            {marketSideBadge.label}
          </span>
        ) : null}
        {level3 ? (
          <>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/12 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-400">
              <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
              هویت تایید شده
            </span>
            {showTrustedSellerBadge ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
                فروشنده معتبر
              </span>
            ) : null}
          </>
        ) : null}
      </div>
    ) : null;

  const statsDl = (
    <dl className="border-border flex w-full flex-col gap-0 divide-y divide-border border-t border-border text-[13px]">
      <div className="flex items-center justify-between gap-3 py-2">
        <dt className="text-muted-foreground flex items-center gap-1.5">عضویت</dt>
        <dd className="text-foreground text-sm font-bold">{joinLine}</dd>
      </div>
      <div className="flex items-center justify-between gap-3 py-2">
        <dt className="text-muted-foreground flex items-center gap-1.5">موقعیت</dt>
        <dd className="text-foreground text-end text-sm font-bold">{location}</dd>
      </div>
      <div className="flex items-center justify-between gap-3 py-2">
        <dt className="text-muted-foreground">آگهی‌های فعال</dt>
        <dd className="text-foreground text-sm font-bold">
          {activeCount.toLocaleString('fa-IR')} آگهی
        </dd>
      </div>
    </dl>
  );

  const aboutSection = (
    <section
      className="border-border bg-card text-card-foreground rounded-lg border p-4 shadow-[0_10px_30px_rgba(15,23,36,0.04)] sm:p-6 md:p-7"
      aria-labelledby="profile-about-heading"
    >
      <h2
        id="profile-about-heading"
        className="text-foreground mb-3 flex scroll-mt-28 items-center gap-2 text-base font-extrabold md:mb-4 md:text-lg"
      >
        <span aria-hidden className="bg-primary inline-block h-5 w-1.5 shrink-0 rounded-sm" />
        درباره {displayName}
      </h2>
      {aboutTextTrimmed ? (
        <p className="text-muted-foreground whitespace-pre-wrap text-[14px] leading-[1.85] text-justify">
          {aboutTextTrimmed}
        </p>
      ) : (
        <p className="text-muted-foreground text-[13px] leading-snug">
          این کاربر هنوز توضیحاتی در پروفایل ثبت نکرده است.
        </p>
      )}

      {activityTags.length > 0 ? (
        <>
          <h3 className="text-foreground mt-4 mb-2 text-[14px] font-bold md:mt-5">
            حوزه‌های فعالیت اصلی
          </h3>
          <ul className="flex flex-wrap gap-2">
            {activityTags.map((tag) => (
              <li key={tag.key}>
                <span className="border-border bg-muted/50 text-foreground inline-flex rounded-md border px-3 py-1.5 text-[12px] font-medium">
                  {tag.label}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );

  const listingsSection = (
    <section
      className="border-border bg-card text-card-foreground rounded-lg border p-4 shadow-[0_10px_30px_rgba(15,23,36,0.04)] sm:p-6 md:p-7"
      aria-labelledby="profile-listings-heading"
    >
      <h2
        id="profile-listings-heading"
        className="text-foreground mb-3 flex scroll-mt-28 items-center gap-2 text-base font-extrabold md:mb-4 md:text-lg"
      >
        <span aria-hidden className="bg-primary inline-block h-5 w-1 shrink-0 rounded-sm" />
        آگهی‌های فعال کاربر
      </h2>

      {listings.length === 0 ? (
        <p className="text-muted-foreground rounded-lg border border-dashed border-border/80 bg-muted/20 px-3 py-9 text-center text-[13px] md:py-12">
          هنوز آگهی فعالی برای نمایش ثبت نشده است.
        </p>
      ) : (
        <ul className="grid list-none gap-4 p-0 sm:grid-cols-2 md:gap-5">
          {listings.map((listing) => {
            const img = listingPrimaryImageUrl(listing);
            const { badgeLabel, listingKind } = listingTypeToCard(listing.type);
            const { main, unitSuffix } = formatListingPriceParts(listing);
            return (
              <li key={listing.id}>
                <BrowseListingCard
                  href={ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}
                  imageSrc={img}
                  imageAlt={listing.title}
                  badgeLabel={badgeLabel}
                  listingKind={listingKind}
                  locationLine={listingLocationLine(listing)}
                  timeLine={formatListingRelativeTime(listing.createdAt)}
                  title={listing.title}
                  subtitle={listingSubtitle(listing)}
                  priceLine={main}
                  priceUnitSuffix={unitSuffix}
                  footerHighlight={listing.isFeatured ? 'ویژه' : undefined}
                  mediaCount={(() => {
                    const n = listing.media?.filter((m) => m.mediaType === 'IMAGE').length ?? 0;
                    return n > 1 ? n : undefined;
                  })()}
                />
              </li>
            );
          })}
        </ul>
      )}

      {showViewAllLink ? (
        <div className="mt-5 flex justify-center sm:mt-8 md:mt-10">
          <Link
            href={listingsBrowseHref}
            prefetch={false}
            className="border-border bg-card text-foreground hover:bg-muted/80 inline-flex h-9 items-center justify-center rounded-md border px-6 text-[13px] font-medium transition-colors"
          >
            مشاهده همه
            {typeof listingsMeta.total === 'number'
              ? ` ${listingsMeta.total.toLocaleString('fa-IR')} آگهی`
              : ' آگهی‌ها'}
          </Link>
        </div>
      ) : null}
    </section>
  );

  const reportBlock = (
    <div className="border-border bg-card rounded-lg border p-3 shadow-[0_10px_30px_rgba(15,23,36,0.04)]">
      <button
        type="button"
        disabled
        className="border-border text-muted-foreground hover:bg-muted/40 inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-md border border-dashed px-3 text-[13px] font-medium opacity-80"
        title="به‌زودی"
      >
        <Flag className="size-4 shrink-0" aria-hidden />
        گزارش تخلف کاربر
      </button>
    </div>
  );

  return (
    <div dir="rtl" className="overflow-x-hidden bg-background text-foreground">
      {/* موبایل — مانند تک‌صفحه آگهی */}
      <div className="md:hidden">
        <MobileScreenHeader
          right={
            <ListingDetailShareButton title={displayName} copyToastTitle="لینک پروفایل کپی شد" />
          }
        />

        <div className="px-4 pb-[5.25rem] pt-[calc(3.25rem+0.75rem)]">
          <div className="border-border bg-card mb-4 rounded-lg border p-4 text-center shadow-[0_10px_30px_rgba(15,23,36,0.04)]">
            <div className="border-primary/10 relative mx-auto mb-2 flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] bg-muted">
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="size-full object-cover" />
              ) : (
                <UserCircle2 className="text-muted-foreground size-10" aria-hidden />
              )}
            </div>
            <h1 className="text-foreground mb-0.5 text-base font-extrabold leading-tight">
              {displayName}
            </h1>
            <p className="text-muted-foreground mb-2 text-[13px] leading-snug">{subtitle}</p>
            {profileBadgeBlock}
            {statsDl}
          </div>

          <div className="flex flex-col gap-3.5">
            {aboutSection}
            {listingsSection}
            {reportBlock}
          </div>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 p-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] backdrop-blur">
          <Button
            type="button"
            className="h-10 w-full text-[13px] font-bold"
            onClick={() => {
              if (!isAuthenticated) {
                onLoginClick?.();
                return;
              }
              setContactModalOpen(true);
            }}
          >
            اطلاعات حساب کاربری
          </Button>
        </div>

        <Modal open={contactModalOpen} onOpenChange={setContactModalOpen}>
          <ModalContent
            className="max-h-[92dvh] overflow-y-auto p-4 sm:p-5"
            aria-describedby={undefined}
          >
            <ModalHeader>
              <ModalTitle className="text-[15px]">اطلاعات تماس</ModalTitle>
            </ModalHeader>
            {contactPanel}
          </ModalContent>
        </Modal>
      </div>

      {/* دسکتاپ */}
      <div className="hidden min-h-screen flex-1 flex-col pb-20 pt-6 sm:pb-24 sm:pt-8 md:flex md:pb-28 md:pt-10 lg:pt-12">
        <Container size="lg" className="pb-3 sm:pb-4">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-x-8 lg:gap-y-6">
            <div className="flex flex-col gap-5">
              {aboutSection}
              {listingsSection}
            </div>

            <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
              <div className="border-border bg-card rounded-lg border p-6 pb-7 text-center shadow-[0_10px_30px_rgba(15,23,36,0.04)]">
                <div className="border-primary/10 relative mx-auto mb-3 flex size-[88px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] bg-muted">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="size-full object-cover" />
                  ) : (
                    <UserCircle2 className="text-muted-foreground size-12" aria-hidden />
                  )}
                </div>
                <h1 className="text-foreground mb-1 text-lg font-extrabold">{displayName}</h1>
                <p className="text-muted-foreground mb-3 text-[13px] leading-snug">{subtitle}</p>

                {marketSideBadge || level3 ? (
                  <div className="mb-4 flex flex-wrap justify-center gap-1.5">
                    {marketSideBadge ? (
                      <span
                        className={`inline-flex items-center gap-1 ${marketSideBadge.className}`}
                        dir="rtl"
                      >
                        {marketSideBadge.label}
                      </span>
                    ) : null}
                    {level3 ? (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/12 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-400">
                          <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
                          هویت تایید شده
                        </span>
                        {showTrustedSellerBadge ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
                            فروشنده معتبر
                          </span>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                ) : null}

                <div className="text-start">{contactPanel}</div>

                <dl className="border-border mt-4 flex w-full flex-col gap-0 divide-y divide-border border-t border-border text-[13px]">
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-muted-foreground flex items-center gap-1.5">عضویت</dt>
                    <dd className="text-foreground text-sm font-bold">{joinLine}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-muted-foreground flex items-center gap-1.5">موقعیت</dt>
                    <dd className="text-foreground text-end text-sm font-bold">{location}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-muted-foreground">آگهی‌های فعال</dt>
                    <dd className="text-foreground text-sm font-bold">
                      {activeCount.toLocaleString('fa-IR')} آگهی
                    </dd>
                  </div>
                </dl>
              </div>

              {reportBlock}
            </aside>
          </div>
        </Container>
      </div>
    </div>
  );
}
