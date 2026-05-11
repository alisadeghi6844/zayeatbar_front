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
      className="block w-full shrink-0 overflow-hidden rounded-lg border-2 border-border bg-card shadow-sm transition-shadow hover:shadow-md flex flex-col"
    >
      <div className="relative h-[124px] bg-secondary">
        <Image
          src={imageSrc}
          alt={listing.title}
          fill
          unoptimized
          className="object-cover"
          sizes="258px"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/40" />
        <div className="absolute right-3 top-3 left-3 flex items-start justify-between gap-3">
          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2 py-1 text-[11px] font-bold whitespace-nowrap',
              listing.type === 'SELL' ? 'text-primary' : 'text-emerald-600'
            )}
          >
            {listing.type === 'SELL' ? 'فروش' : 'درخواست خرید'}
          </div>
          <div />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="line-clamp-2 min-h-[25px] text-[14px] font-bold leading-6 text-foreground">
          {listing.title}
        </div>

        {subtitle ? (
          <div className="rounded-md bg-background px-2.5 py-2">
            <div className="truncate text-sm font-semibold text-foreground">{subtitle}</div>
          </div>
        ) : null}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 opacity-80" />
          <span className="truncate leading-5">{location}</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-muted/80 pt-2">
          <div>
            <div className="mb-1 whitespace-nowrap text-[11px] text-muted-foreground">قیمت</div>
            <div className="truncate text-[14px] font-extrabold text-foreground">{main}</div>
            {unitSuffix ? (
              <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{unitSuffix}</div>
            ) : null}
          </div>
          <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold text-muted-foreground">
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
              className="overflow-hidden pb-2 [-webkit-tap-highlight-color:transparent]"
              dir="rtl"
            >
              <div className="flex touch-pan-x gap-4 md:max-[998px]:gap-3">
                {safeListings.map((listing) => (
                  <div key={listing.id} className="min-w-0 shrink-0 flex-[0_0_258px]">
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
