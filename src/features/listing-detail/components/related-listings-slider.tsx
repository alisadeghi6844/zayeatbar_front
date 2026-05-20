'use client';

import { ROUTES } from '@/constants';
import {
  formatListingPriceParts,
  formatListingRelativeTime,
  listingLocationLine,
  listingPrimaryImageUrl,
  listingSubtitle,
} from '@/features/browse-layout/lib/listing-catalog-mappers';
import type { Listing } from '@/types';
import { cn } from '@/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo } from 'react';

function ListingCardItem({ listing }: { listing: Listing }) {
  const imageSrc = listingPrimaryImageUrl(listing);
  const subtitle = listingSubtitle(listing);
  const location = listingLocationLine(listing);
  const relativeTime = formatListingRelativeTime(listing.createdAt);
  const { main, unitSuffix } = formatListingPriceParts(listing);

  return (
    <Link
      href={ROUTES.LISTING_PUBLIC_DETAIL(listing.id)}
      className="flex h-[292px] w-full shrink-0 flex-col overflow-hidden rounded-lg border border-border/60 bg-card shadow-sm transition-shadow hover:shadow-md sm:h-[306px] md:h-[324px] touch-pan-y"
    >
      <div className="relative h-[114px] bg-secondary md:h-[124px]">
        <Image
          src={imageSrc}
          alt={listing.title}
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 640px) 200px, (max-width: 768px) 232px, 258px"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/40" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2 md:right-3 md:left-3 md:top-3 md:gap-3">
          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2 py-1 font-bold whitespace-nowrap',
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
        <div className="min-h-[24px] line-clamp-2 text-[13px] font-bold leading-5 text-foreground md:min-h-[25px] md:text-[14px] md:leading-6">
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

export function RelatedListingsSlider({
  title = 'آگهی‌های مرتبط',
  listings,
}: {
  title?: string;
  listings: Listing[];
}) {
  const safeListings = useMemo(() => listings ?? [], [listings]);
  const slideCount = safeListings.length;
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

  if (!safeListings || safeListings.length === 0) return null;

  return (
    <section className="bg-card py-10 md:py-12 md:max-[998px]:py-10">
      <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6 md:max-[998px]:px-5">
        <h2 className="mb-5 text-right text-[22px] font-bold text-foreground md:max-[998px]:mb-4 md:max-[998px]:text-[20px]">
          {title}
        </h2>

        <div className="relative">
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="اسلاید قبلی"
            className="absolute right-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm md:flex md:max-[998px]:h-8 md:max-[998px]:w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="اسلاید بعدی"
            className="absolute left-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm md:flex md:max-[998px]:h-8 md:max-[998px]:w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="md:px-11 md:max-[998px]:px-8">
            <div
              ref={emblaRef}
              className="overflow-hidden pb-2 [-webkit-tap-highlight-color:transparent] touch-pan-y"
              dir="rtl"
            >
              <div className="flex gap-2.5 sm:gap-3 md:gap-3 md:max-[998px]:gap-3 lg:gap-4">
                {safeListings.map((listing) => (
                  <div
                    key={listing.id}
                    className="min-w-0 shrink-0 flex-[0_0_200px] sm:flex-[0_0_232px] md:flex-[0_0_258px]"
                  >
                    <ListingCardItem listing={listing} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
