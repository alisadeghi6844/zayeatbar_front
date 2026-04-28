'use client';

import { cn } from '@/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useState } from 'react';

export type HorizontalChipsSliderProps = {
  children: ReactNode;
  className?: string;
  /** تغییر این مقدار باعث `reInit` امبلا می‌شود (مثلاً join از id آیتم‌ها) */
  syncKey?: string;
};

/**
 * اسلایدر افقی برای بج‌ها — بدون اسکرول‌بار؛ کشیدن با لمس/درگ و دکمهٔ فلش روی `sm+`.
 */
export function HorizontalChipsSlider({
  children,
  className,
  syncKey,
}: HorizontalChipsSliderProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      axis: 'x',
      direction: 'rtl',
      dragFree: true,
      containScroll: 'trimSnaps',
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

  // biome-ignore lint/correctness/useExhaustiveDependencies: Re-init on syncKey change
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
  }, [emblaApi, syncKey]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  return (
    <div className={cn('group/chips-slider relative min-w-0', className)}>
      <div
        className="overflow-hidden pb-0.5 [-webkit-tap-highlight-color:transparent]"
        ref={emblaRef}
      >
        <div className="flex touch-pan-x items-center gap-1.5 px-0.5 sm:px-10">{children}</div>
      </div>

      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 start-0 z-[1] w-8 bg-gradient-to-l from-background to-transparent sm:w-10',
          !canPrev && 'opacity-0'
        )}
        aria-hidden
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 end-0 z-[1] w-8 bg-gradient-to-r from-background to-transparent sm:w-10',
          !canNext && 'opacity-0'
        )}
        aria-hidden
      />

      <div className="pointer-events-none absolute inset-y-0 start-0 z-[2] hidden w-10 items-center justify-center sm:flex">
        <button
          type="button"
          disabled={!canPrev}
          onClick={scrollPrev}
          aria-label="بج‌های فیلتر قبلی"
          className={cn(
            'pointer-events-auto flex size-8 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card/95 text-foreground shadow-sm transition-opacity',
            'hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            !canPrev && 'pointer-events-none opacity-0'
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
          aria-label="بج‌های فیلتر بعدی"
          className={cn(
            'pointer-events-auto flex size-8 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card/95 text-foreground shadow-sm transition-opacity',
            'hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            !canNext && 'pointer-events-none opacity-0'
          )}
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** هر بچ را داخل یک اسلاید امبلا بپیچد. */
export function HorizontalChipsSliderSlide({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn('min-w-0 shrink-0 grow-0 basis-auto', className)}>{children}</div>;
}
