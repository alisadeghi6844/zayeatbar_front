'use client';

import { ROUTES } from '@/constants';
import {
  type CatalogQuery,
  catalogPathWithQuery,
} from '@/features/browse-layout/lib/catalog-query';
import {
  formatListingPriceParts,
  formatListingRelativeTime,
  listingLocationLine,
  listingPrimaryImageUrl,
  listingSubtitle,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import type { Listing } from '@/types';
import { cn, parseApiDate } from '@/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

type HomeListingTab = 'SELL' | 'BUY';

const TAB_ITEMS: Array<{ id: HomeListingTab; label: string }> = [
  { id: 'SELL', label: 'آگهی‌های فروش' },
  { id: 'BUY', label: 'درخواست‌های خرید' },
];

function ListingCardItem({ listing }: { listing: Listing }) {
  const imageSrc = listingPrimaryImageUrl(listing);
  const subtitle = listingSubtitle(listing);
  const location = listingLocationLine(listing);
  const relativeTime = formatListingRelativeTime(listing.createdAt);
  const { main, unitSuffix } = formatListingPriceParts(listing);

  return (
    <Link
      href={ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}
      className="flex h-[292px] w-[200px] shrink-0 flex-col overflow-hidden rounded-lg border border-border/60 bg-card shadow-sm transition-shadow hover:shadow-md sm:h-[306px] sm:w-[232px] md:h-[324px] md:w-[258px] touch-pan-y"
    >
      <div className="relative h-[114px] bg-secondary md:h-[124px]">
        <Image
          src={imageSrc}
          alt={listing.title}
          fill
          unoptimized
          className="object-cover"
          sizes="258px"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/40" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2 md:right-3 md:left-3 md:top-3 md:gap-3">
          <div
            className={cn(
              'inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold bg-white/92 whitespace-nowrap',
              'text-[10px] md:text-[11px]',
              listing.type === 'SELL' ? 'text-primary' : 'text-emerald-600'
            )}
          >
            {listing.type === 'SELL' ? 'فروش' : 'درخواست خرید'}
          </div>
          <div />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-2.5 md:gap-2 md:p-3">
        <div className="min-h-[24px] line-clamp-2 text-[13px] leading-5 font-bold text-foreground md:min-h-[25px] md:text-[14px] md:leading-6">
          {listing.title}
        </div>

        {subtitle ? (
          <div className="rounded-md bg-background px-2 py-1.5 md:px-2.5 md:py-2">
            <div className="truncate text-[12px] font-semibold text-foreground md:text-sm">
              {subtitle}
            </div>
          </div>
        ) : null}

        <div className="flex items-center gap-1 text-[11px] text-muted-foreground md:gap-1.5 md:text-xs">
          <MapPin className="h-3 w-3 shrink-0 opacity-80 md:h-3.5 md:w-3.5" />
          <span className="truncate leading-4 md:leading-5">{location}</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-1.5 border-t border-muted/80 pt-1.5 md:gap-2 md:pt-2">
          <div>
            <div className="mb-0.5 whitespace-nowrap text-[10px] text-muted-foreground md:mb-1 md:text-[11px]">
              قیمت
            </div>
            <div className="truncate text-[13px] font-extrabold text-foreground md:text-[14px]">
              {main}
            </div>
            {unitSuffix ? (
              <div className="mt-0.5 truncate text-[10px] text-muted-foreground md:text-[11px]">
                {unitSuffix}
              </div>
            ) : null}
          </div>
          <span className="shrink-0 whitespace-nowrap text-[10px] font-semibold text-muted-foreground md:text-[11px]">
            {relativeTime ?? '-'}
          </span>
        </div>
      </div>
    </Link>
  );
}

function buildListingsCatalogHref(
  type: HomeListingTab | undefined,
  categoryId?: string,
  categoryName?: string,
  listingsSearch?: string
): string {
  const trimmedSearch = listingsSearch?.trim();
  if (trimmedSearch) {
    const query: CatalogQuery = {
      sort: 'NEWEST',
      page: 1,
      limit: 18,
      search: trimmedSearch,
      ...(type ? { type } : {}),
    };
    return catalogPathWithQuery(ROUTES.LISTINGS, query);
  }

  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (categoryId?.trim()) params.set('categoryId', categoryId.trim());
  if (categoryName?.trim()) params.set('categoryName', categoryName.trim());
  const qs = params.toString();
  return qs ? `${ROUTES.LISTINGS}?${qs}` : ROUTES.LISTINGS;
}

function ViewAllListingsCard({
  type,
  categoryId,
  categoryName,
  listingsSearch,
}: {
  type?: HomeListingTab;
  categoryId?: string;
  categoryName?: string;
  listingsSearch?: string;
}) {
  const href = buildListingsCatalogHref(type, categoryId, categoryName, listingsSearch);
  const title =
    type === 'SELL'
      ? 'مشاهده همه آگهی‌های فروش'
      : type === 'BUY'
        ? 'مشاهده همه درخواست‌های خرید'
        : 'مشاهده همه آگهی‌ها';
  const subtitle =
    type === 'SELL'
      ? 'لیست کامل آگهی‌های فروش'
      : type === 'BUY'
        ? 'لیست کامل درخواست‌های خرید'
        : 'لیست کامل آگهی‌های خرید و فروش';

  return (
    <Link
      href={href}
      className="flex h-[292px] w-full shrink-0 flex-col overflow-hidden rounded-lg border border-dashed border-border bg-gradient-to-b from-primary/10 via-card to-card p-3 shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-[306px] md:h-[324px] md:p-4"
    >
      <div className="flex h-full flex-1 flex-col justify-between">
        <div className="space-y-1.5 md:space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary md:gap-2 md:px-3 md:text-xs">
            مشاهده همه
          </div>
          <div className="text-[13px] font-extrabold leading-5 text-foreground md:text-[15px] md:leading-6">
            {title}
          </div>
          <div className="text-[12px] leading-5 text-muted-foreground md:text-[13px] md:leading-6">
            {subtitle}
          </div>
        </div>
        <div className="mt-3 inline-flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5 text-[12px] font-bold text-foreground md:mt-4 md:px-3 md:py-2 md:text-sm">
          <span>ورود به صفحه آگهی‌ها</span>
          <ArrowLeft className="h-3.5 w-3.5 text-primary md:h-4 md:w-4" aria-hidden />
        </div>
      </div>
    </Link>
  );
}

export type ListingsSectionClientProps = {
  sellListings: Listing[];
  buyListings: Listing[];
  /** فیلتر دسته — لینک «مشاهده همه» و کارت پایانی */
  categoryId?: string;
  categoryName?: string;
  /** جستجوی کاتالوگ آگهی (`search=`) — مثل صفحه آگهی‌ها */
  listingsSearch?: string;
  sectionTitle?: string;
  className?: string;
  containerClassName?: string;
};

export function ListingsSectionClient({
  sellListings,
  buyListings,
  categoryId,
  categoryName,
  listingsSearch,
  sectionTitle = 'آگهی‌های خرید و فروش',
  className,
  containerClassName,
}: ListingsSectionClientProps) {
  const [activeTab, setActiveTab] = useState<HomeListingTab>('SELL');
  const [isMobile, setIsMobile] = useState(false);

  const mergedMobileListings = useMemo(
    () =>
      [...sellListings, ...buyListings].sort(
        (a, b) =>
          (parseApiDate(b.createdAt)?.getTime() ?? 0) - (parseApiDate(a.createdAt)?.getTime() ?? 0)
      ),
    [buyListings, sellListings]
  );
  const activeListings = useMemo(() => {
    if (isMobile) return mergedMobileListings;
    return activeTab === 'SELL' ? sellListings : buyListings;
  }, [activeTab, buyListings, isMobile, mergedMobileListings, sellListings]);
  const listingsCatalogHref = isMobile
    ? buildListingsCatalogHref(undefined, categoryId, categoryName, listingsSearch)
    : buildListingsCatalogHref(activeTab, categoryId, categoryName, listingsSearch);

  const safeListings = useMemo(() => activeListings ?? [], [activeListings]);

  const slideCount = safeListings.length > 0 ? safeListings.length + 1 : 1;
  const listingsReinitKey = useMemo(() => safeListings.map((l) => l.id).join(','), [safeListings]);

  const emblaOptions = useMemo(() => {
    void listingsReinitKey;
    return {
      axis: 'x' as const,
      direction: 'rtl' as const,
      loop: false,
      align: 'start' as const,
      containScroll: slideCount > 1 ? ('trimSnaps' as const) : undefined,
      dragFree: true,
      skipSnaps: true,
      slidesToScroll: 1,
    };
  }, [slideCount, listingsReinitKey]);

  const [emblaRef, emblaApi] = useEmblaCarousel(emblaOptions, []);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit(emblaOptions);
    emblaApi.scrollTo(0, true);
  }, [emblaApi, emblaOptions]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)');
    const onMediaChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    setIsMobile(media.matches);
    media.addEventListener('change', onMediaChange);
    return () => media.removeEventListener('change', onMediaChange);
  }, []);

  return (
    <section
      className={cn('bg-card py-10 md:py-12 md:max-[998px]:py-10', className)}
      aria-labelledby="listings-section-heading"
    >
      <div
        className={cn(
          'mx-auto w-full max-w-[1280px] px-4 md:px-6 md:max-[998px]:px-5',
          containerClassName
        )}
      >
        <h2
          id="listings-section-heading"
          className="mb-5 hidden text-right text-[22px] font-bold text-foreground sm:block md:max-[998px]:mb-4 md:max-[998px]:text-[20px]"
        >
          {sectionTitle}
        </h2>
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-border pb-3 md:gap-6 md:pb-3.5 md:max-[998px]:mb-5 md:max-[998px]:pb-2.5">
          <div className="hidden gap-4 overflow-x-auto sm:flex md:gap-6 md:max-[998px]:gap-4">
            {TAB_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  ' text-sm sm:text-[14px] font-semibold pb-2 border-b-2 border-transparent whitespace-nowrap transition-colors cursor-pointer md:text-[15px] md:pb-3.5 md:max-[998px]:text-[14px] md:max-[998px]:pb-3',
                  activeTab === id
                    ? 'text-primary border-primary'
                    : 'text-muted-foreground border-transparent'
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
            <span className="text-right text-md md:text-lg font-bold text-foreground sm:hidden">
              {sectionTitle}
            </span>
            <Link
              href={listingsCatalogHref}
              className="text-xs sm:text-sm font-medium text-primary whitespace-nowrap"
            >
              مشاهده همه
            </Link>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="اسلاید قبلی"
            className="absolute right-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm lg:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="اسلاید بعدی"
            className="absolute left-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm lg:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="lg:px-11">
            <div
              ref={emblaRef}
              className="overflow-hidden pb-2 [-webkit-tap-highlight-color:transparent] touch-pan-y"
              dir="rtl"
            >
              <div className="flex gap-2.5 sm:gap-3 md:gap-3 lg:gap-4">
                {activeListings.length > 0 ? (
                  <>
                    {activeListings.map((listing) => (
                      <div
                        key={listing.id}
                        className="min-w-0 flex-[0_0_200px] sm:flex-[0_0_232px] md:flex-[0_0_258px]"
                      >
                        <ListingCardItem listing={listing} />
                      </div>
                    ))}
                    <div className="min-w-0 flex-[0_0_200px] sm:flex-[0_0_232px] md:flex-[0_0_258px]">
                      <ViewAllListingsCard
                        type={isMobile ? undefined : activeTab}
                        categoryId={categoryId}
                        categoryName={categoryName}
                        listingsSearch={listingsSearch}
                      />
                    </div>
                  </>
                ) : (
                  <div className="min-w-0 w-full flex-[0_0_100%] rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    آگهی‌ای برای نمایش در این بخش وجود ندارد.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
