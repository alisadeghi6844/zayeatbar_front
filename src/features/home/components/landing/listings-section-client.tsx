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
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';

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
      className="w-[258px] shrink-0 bg-card border-2 border-border rounded-lg overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow"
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
        <div className="absolute top-3 right-3 left-3 flex justify-between items-start gap-3">
          <div
            className={cn(
              'inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold bg-white/92 whitespace-nowrap',
              listing.type === 'SELL' ? 'text-primary' : 'text-emerald-600'
            )}
          >
            {listing.type === 'SELL' ? 'فروش' : 'درخواست خرید'}
          </div>
          <div />
        </div>
      </div>

      <div className="p-3 flex flex-col gap-2 flex-1">
        <div className="text-[14px] font-bold text-foreground leading-6 min-h-[25px] line-clamp-2">
          {listing.title}
        </div>

        {subtitle ? (
          <div className="bg-background rounded-md px-2.5 py-2">
            <div className="text-sm font-semibold text-foreground truncate">{subtitle}</div>
          </div>
        ) : null}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 opacity-80" />
          <span className="truncate leading-5">{location}</span>
        </div>

        <div className="mt-auto pt-2 border-t border-muted/80 flex justify-between items-end gap-2">
          <div>
            <div className="text-[11px] text-muted-foreground mb-1 whitespace-nowrap">قیمت</div>
            <div className="text-[14px] font-extrabold text-foreground truncate">{main}</div>
            {unitSuffix ? (
              <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{unitSuffix}</div>
            ) : null}
          </div>
          <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap shrink-0">
            {relativeTime ?? '-'}
          </span>
        </div>
      </div>
    </Link>
  );
}

function ViewAllListingsCard({ type }: { type: HomeListingTab }) {
  const href = `${ROUTES.LISTINGS}?type=${encodeURIComponent(type)}`;
  const title = type === 'SELL' ? 'مشاهده همه آگهی‌های فروش' : 'مشاهده همه درخواست‌های خرید';
  const subtitle = type === 'SELL' ? 'لیست کامل آگهی‌های فروش' : 'لیست کامل درخواست‌های خرید';

  return (
    <Link
      href={href}
      className="w-[258px] shrink-0 overflow-hidden rounded-lg border border-dashed border-border bg-gradient-to-b from-primary/10 via-card to-card p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex h-full min-h-[220px] flex-col justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            مشاهده همه
          </div>
          <div className="text-[15px] font-extrabold leading-6 text-foreground">{title}</div>
          <div className="text-[13px] leading-6 text-muted-foreground">{subtitle}</div>
        </div>
        <div className="mt-4 inline-flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-sm font-bold text-foreground">
          <span>ورود به صفحه آگهی‌ها</span>
          <ArrowLeft className="h-4 w-4 text-primary" aria-hidden />
        </div>
      </div>
    </Link>
  );
}

export function ListingsSectionClient({
  sellListings,
  buyListings,
}: {
  sellListings: Listing[];
  buyListings: Listing[];
}) {
  const [activeTab, setActiveTab] = useState<HomeListingTab>('SELL');
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
    pointerId: number | null;
    captured: boolean;
  }>({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
    pointerId: null,
    captured: false,
  });

  const activeListings = useMemo(
    () => (activeTab === 'SELL' ? sellListings : buyListings),
    [activeTab, buyListings, sellListings]
  );
  const listingsCatalogHref = `${ROUTES.LISTINGS}?type=${encodeURIComponent(activeTab)}`;

  const scroll = (dir: 'prev' | 'next') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'prev' ? 310 : -310, behavior: 'smooth' });
  };

  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    // Drag avec clic gauche (desktop) + touch (mobile).
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragStateRef.current.isDown = true;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.startScrollLeft = el.scrollLeft;
    dragStateRef.current.moved = false;
    dragStateRef.current.captured = false;
  };

  const onPointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = scrollRef.current;
    const state = dragStateRef.current;
    if (!el || !state.isDown) return;
    if (state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const threshold = 8;
    if (!state.moved) {
      if (Math.abs(dx) < threshold) return;
      state.moved = true;
    }

    if (!state.captured) {
      state.captured = true;
      el.setPointerCapture(e.pointerId);
    }

    el.scrollLeft = state.startScrollLeft - dx;

    // Empêche la sélection de texte / drag d'éléments pendant le déplacement.
    if (state.moved) e.preventDefault();
  };

  const endDrag: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = scrollRef.current;
    const state = dragStateRef.current;
    if (!el || !state.isDown) return;
    if (state.pointerId !== e.pointerId) return;

    state.isDown = false;
    state.pointerId = null;
    state.captured = false;

    try {
      el.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onClickCapture: React.MouseEventHandler<HTMLDivElement> = (e) => {
    // On bloque uniquement si on a dragué (utile pour touch/trackpad).
    if (!dragStateRef.current.moved) return;
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current.moved = false;
  };

  const onContextMenu: React.MouseEventHandler<HTMLDivElement> = (e) => {
    // Empêche l'ouverture du menu contextuel pendant un drag.
    if (!dragStateRef.current.isDown && !dragStateRef.current.moved) return;
    e.preventDefault();
  };

  const onDragStart: React.DragEventHandler<HTMLDivElement> = (e) => {
    // Empêche le "ghost drag" des images/liens dans le slider.
    e.preventDefault();
  };

  return (
    <section className="py-12 bg-card">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <h2 className="text-[22px] font-bold text-foreground text-right mb-5">
          آگهی‌های خرید و فروش
        </h2>
        <div className="flex items-end justify-between gap-6 pb-3.5 border-b border-border mb-6">
          <div className="flex gap-6 overflow-hidden">
            {TAB_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={cn(
                  'text-[15px] font-semibold pb-3.5 -mb-[15px] border-b-2 whitespace-nowrap transition-colors cursor-pointer',
                  activeTab === id
                    ? 'text-primary border-primary'
                    : 'text-muted-foreground border-transparent'
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={listingsCatalogHref}
              className="text-sm font-medium text-primary whitespace-nowrap"
            >
              مشاهده همه
            </Link>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scroll('prev')}
            aria-label="اسلاید قبلی"
            className="absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-background/95 border border-border text-foreground flex items-center justify-center shadow-sm"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('next')}
            aria-label="اسلاید بعدی"
            className="absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-background/95 border border-border text-foreground flex items-center justify-center shadow-sm"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto px-11 pb-2 scrollbar-none select-none cursor-grab active:cursor-grabbing"
            style={{ scrollbarWidth: 'none', touchAction: 'pan-y' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            onClickCapture={onClickCapture}
            onContextMenu={onContextMenu}
            onDragStart={onDragStart}
          >
            {activeListings.length > 0 ? (
              <>
                {activeListings.map((listing) => (
                  <ListingCardItem key={listing.id} listing={listing} />
                ))}
                <ViewAllListingsCard type={activeTab} />
              </>
            ) : (
              <div className="w-full rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                آگهی‌ای برای نمایش در این بخش وجود ندارد.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
