'use client';

import type { ListingGalleryItem } from '@/features/listing-detail/lib/listing-detail-mappers';
import { cn } from '@/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

export type ListingDetailGalleryProps = {
  items: ListingGalleryItem[];
  fallbackUrl: string;
  title: string;
};

/** تامبنیل‌های صفحهٔ جزئیات (کمی بزرگ‌تر از قبل) */
const THUMB_SLIDE_LIGHT =
  'min-w-0 shrink-0 grow-0 basis-[calc(34%-0.35rem)] sm:basis-[calc(29%-0.42rem)] md:basis-[calc(28.571%-0.4rem)]';
/** تامبنیل‌های لایت‌باکس (کمی کوچک‌تر) */
const THUMB_SLIDE_DARK =
  'min-w-0 shrink-0 grow-0 basis-[calc(16.666%-0.26rem)] sm:basis-[calc(14.285%-0.28rem)] md:basis-[calc(14.285%-0.3rem)]';

type ThumbRailProps = {
  items: ListingGalleryItem[];
  active: number;
  onSelect: (index: number) => void;
  /** استایل روشن (صفحه) یا تیره (لایت‌باکس) */
  variant: 'light' | 'dark';
  ariaLabel: string;
  /** برای `reInit` امبلا وقتی لیست تصاویر عوض می‌شود */
  syncKey: string;
};

function GalleryThumbRail({
  items,
  active,
  onSelect,
  variant,
  ariaLabel,
  syncKey,
}: ThumbRailProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      axis: 'x',
      direction: 'rtl',
      align: 'start',
      containScroll: 'trimSnaps',
      dragFree: true,
    },
    []
  );

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    updateButtons();
    emblaApi.on('reInit', updateButtons);
    emblaApi.on('select', updateButtons);
    emblaApi.on('scroll', updateButtons);
    return () => {
      emblaApi.off('reInit', updateButtons);
      emblaApi.off('select', updateButtons);
      emblaApi.off('scroll', updateButtons);
    };
  }, [emblaApi, updateButtons]);

  useEffect(() => {
    if (!emblaApi || items.length === 0) return;
    const i = Math.min(Math.max(active, 0), items.length - 1);
    emblaApi.scrollTo(i);
  }, [active, emblaApi, items.length]);

  useEffect(() => {
    void syncKey;
    emblaApi?.reInit();
  }, [emblaApi, syncKey]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const isDark = variant === 'dark';
  const thumbSlideClass = isDark ? THUMB_SLIDE_DARK : THUMB_SLIDE_LIGHT;
  const thumbImageSizes = isDark ? '64px' : '200px';

  return (
    <div
      className={cn('group/thumbs relative min-w-0', isDark && 'text-white')}
      role="tablist"
      aria-label={ariaLabel}
    >
      <div
        className="overflow-hidden pb-0.5 [-webkit-tap-highlight-color:transparent]"
        ref={emblaRef}
      >
        <div
          className={cn(
            'flex touch-pan-x gap-2.5',
            isDark ? 'px-0.5 sm:px-10' : 'ps-0 pe-0.5 sm:ps-0 sm:pe-10'
          )}
        >
          {items.map((item, i) => (
            <div key={item.id} className={thumbSlideClass}>
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`تصویر ${i + 1} از ${items.length}`}
                className={cn(
                  'relative block w-full cursor-pointer overflow-hidden rounded-md border p-0 shadow-sm transition-shadow',
                  isDark
                    ? i === active
                      ? 'border-white ring-2 ring-white/70'
                      : 'border-white/25 hover:border-white/50'
                    : i === active
                      ? 'border-primary bg-card ring-2 ring-primary/20 shadow-[0_0_0_2px_hsl(var(--primary)/0.18)]'
                      : 'border-border bg-card hover:border-primary/40'
                )}
                onClick={() => onSelect(i)}
              >
                <span className="relative block aspect-[4/3] w-full">
                  <Image
                    src={item.url}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                    sizes={thumbImageSizes}
                  />
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 start-0 z-[1] w-8 sm:w-10',
          isDark
            ? 'bg-gradient-to-l from-black/80 to-transparent'
            : 'bg-gradient-to-l from-background to-transparent',
          !canPrev && 'opacity-0'
        )}
        aria-hidden
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 end-0 z-[1] w-8 sm:w-10',
          isDark
            ? 'bg-gradient-to-r from-black/80 to-transparent'
            : 'bg-gradient-to-r from-background to-transparent',
          !canNext && 'opacity-0'
        )}
        aria-hidden
      />

      <div className="pointer-events-none absolute inset-y-0 start-0 z-[2] hidden w-10 items-center justify-center sm:flex">
        <button
          type="button"
          disabled={!canPrev}
          onClick={scrollPrev}
          aria-label="تامبنیل‌های قبلی"
          className={cn(
            'pointer-events-auto flex size-8 shrink-0 items-center justify-center rounded-full border shadow-sm transition-opacity',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isDark
              ? 'border-white/30 bg-black/60 text-white hover:bg-black/80 disabled:opacity-0'
              : 'border-border/80 bg-card/95 text-foreground hover:bg-muted/80 disabled:opacity-0'
          )}
        >
          <ChevronRight className="size-4 shrink-0" aria-hidden />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-y-0 end-0 z-[2] hidden w-10 items-center justify-center sm:flex">
        <button
          type="button"
          disabled={!canNext}
          onClick={scrollNext}
          aria-label="تامبنیل‌های بعدی"
          className={cn(
            'pointer-events-auto flex size-8 shrink-0 items-center justify-center rounded-full border shadow-sm transition-opacity',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isDark
              ? 'border-white/30 bg-black/60 text-white hover:bg-black/80 disabled:opacity-0'
              : 'border-border/80 bg-card/95 text-foreground hover:bg-muted/80 disabled:opacity-0'
          )}
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function ListingDetailGallery({ items, fallbackUrl, title }: ListingDetailGalleryProps) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogTitleId = useId();
  const dialogRootId = useId();

  const safe: ListingGalleryItem[] =
    items.length > 0 ? items : [{ id: 'fallback', url: fallbackUrl }];
  const main = safe[Math.min(active, safe.length - 1)];
  const gallerySyncKey = useMemo(
    () => (items.length > 0 ? items.map((x) => x.id).join('|') : `fallback:${fallbackUrl}`),
    [items, fallbackUrl]
  );

  const openLightbox = useCallback(() => {
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  useLayoutEffect(() => {
    if (!lightboxOpen) return;
    const d = dialogRef.current;
    if (d && typeof d.showModal === 'function' && !d.open) {
      try {
        d.showModal();
      } catch {
        /* نمایش دوباره در Strict Mode */
      }
    }
    queueMicrotask(() => closeBtnRef.current?.focus());
    return () => {
      try {
        if (d?.open) d.close();
      } catch {
        /* */
      }
    };
  }, [lightboxOpen]);

  const goPrev = useCallback(() => {
    setActive((i) => (i <= 0 ? safe.length - 1 : i - 1));
  }, [safe.length]);

  const goNext = useCallback(() => {
    setActive((i) => (i >= safe.length - 1 ? 0 : i + 1));
  }, [safe.length]);

  return (
    <div className="listing-gallery">
      <div className="gallery-main mb-3 overflow-hidden rounded-md border border-border bg-secondary">
        <button
          type="button"
          className="relative block aspect-[16/10] w-full cursor-zoom-in text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onClick={openLightbox}
          aria-haspopup="dialog"
          aria-expanded={lightboxOpen}
          aria-controls={lightboxOpen ? dialogRootId : undefined}
          aria-label="باز کردن گالری در اندازه بزرگ"
        >
          <Image
            src={main.url}
            alt={title}
            fill
            unoptimized
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
        </button>
      </div>

      {safe.length > 1 ? (
        <GalleryThumbRail
          items={safe}
          active={active}
          onSelect={setActive}
          variant="light"
          ariaLabel="تصاویر آگهی"
          syncKey={gallerySyncKey}
        />
      ) : null}

      {lightboxOpen ? (
        <dialog
          ref={dialogRef}
          id={dialogRootId}
          className="fixed inset-0 z-[100] m-0 flex h-dvh max-h-none w-full max-w-none flex-col border-0 bg-black/88 p-0 text-white backdrop:bg-black/88 open:flex"
          aria-labelledby={dialogTitleId}
          onClose={closeLightbox}
          onKeyDown={(e) => {
            if (safe.length <= 1) return;
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              goPrev();
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              goNext();
            }
          }}
        >
          <span id={dialogTitleId} className="sr-only">
            گالری تصاویر — {title}
          </span>

          <div className="flex shrink-0 justify-end p-3 sm:p-4">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="بستن گالری"
              className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center px-3 sm:px-6 relative">
            <button
              type="button"
              className="absolute inset-0 w-full h-full border-0 bg-transparent cursor-default"
              onClick={() => dialogRef.current?.close()}
              aria-label="بستن گالری"
            />
            <div
              className="relative flex max-h-[min(78vh,900px)] w-full max-w-5xl items-center justify-center gap-2 sm:gap-4 pointer-events-none"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="تصویر قبلی"
                onClick={goPrev}
                className="flex shrink-0 rounded-full border border-white/25 bg-black/50 p-1.5 text-white hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:p-2 pointer-events-auto"
              >
                <ChevronRight className="size-5 sm:size-6" aria-hidden />
              </button>
              <div className="relative aspect-video min-h-0 w-full max-h-[min(72vh,820px)] overflow-hidden rounded-lg border border-white/15 bg-black/40 pointer-events-auto">
                <Image
                  src={main.url}
                  alt={title}
                  fill
                  unoptimized
                  className="object-contain"
                  sizes="(max-width: 1280px) 95vw, 1024px"
                  priority
                />
              </div>
              <button
                type="button"
                aria-label="تصویر بعدی"
                onClick={goNext}
                className="flex shrink-0 rounded-full border border-white/25 bg-black/50 p-1.5 text-white hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:p-2 pointer-events-auto"
              >
                <ChevronLeft className="size-5 sm:size-6" aria-hidden />
              </button>
            </div>
          </div>

          {safe.length > 1 ? (
            <div
              className="shrink-0 border-t border-white/10 px-3 py-4 sm:px-6"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <GalleryThumbRail
                items={safe}
                active={active}
                onSelect={setActive}
                variant="dark"
                ariaLabel="انتخاب تصویر در گالری بزرگ"
                syncKey={gallerySyncKey}
              />
            </div>
          ) : null}
        </dialog>
      ) : null}
    </div>
  );
}
