'use client';

import { PriceProductCard } from '@/features/prices/components/price-product-card';
import type { PublicPriceRow } from '@/lib/public-prices-fetch';
import { cn } from '@/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type PricesProductCarouselProps = {
  rows: PublicPriceRow[];
  categoryKey: string;
  emptyMessage?: string;
};

export function PricesProductCarousel({
  rows,
  categoryKey,
  emptyMessage,
}: PricesProductCarouselProps) {
  const slideCount = rows.length;
  const rowsReinitKey = useMemo(() => rows.map((r) => r.key).join(','), [rows]);

  const emblaOptions = useMemo(() => {
    void rowsReinitKey;
    void categoryKey;
    return {
      axis: 'x' as const,
      direction: 'rtl' as const,
      loop: false,
      align: 'start' as const,
      containScroll: slideCount > 1 ? ('trimSnaps' as const) : undefined,
      dragFree: true,
      slidesToScroll: 1,
    };
  }, [slideCount, rowsReinitKey, categoryKey]);

  const [emblaRef, emblaApi] = useEmblaCarousel(emblaOptions, []);
  const [activeIndex, setActiveIndex] = useState(0);
  const canNavigate = slideCount > 1;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActiveIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit(emblaOptions);
    emblaApi.scrollTo(0, true);
    setActiveIndex(0);
  }, [emblaApi, emblaOptions]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  if (!slideCount) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-background px-4 py-10 text-center text-sm leading-relaxed text-muted-foreground">
        {emptyMessage ?? 'محصولی برای نمایش در این دسته یافت نشد.'}
      </p>
    );
  }

  return (
    <div className="relative w-full">
      {canNavigate ? (
        <>
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="محصول قبلی"
            className="absolute -right-1 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md transition-all hover:border-primary hover:text-primary lg:flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="محصول بعدی"
            className="absolute -left-1 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md transition-all hover:border-primary hover:text-primary lg:flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
        </>
      ) : null}

      <div className="overflow-hidden">
        <div
          ref={emblaRef}
          className="overflow-hidden touch-pan-x [-webkit-tap-highlight-color:transparent]"
          dir="rtl"
        >
          <div className="flex gap-1.5 sm:gap-2">
            {rows.map((row) => (
              <div
                key={row.key}
                className="min-w-0 shrink-0 max-sm:flex-[0_0_calc((100%-6px)/1.25)] sm:flex-[0_0_calc((100%-8px)/1.5)] md:flex-[0_0_calc((100%-16px)/3)] lg:flex-[0_0_calc(20%-6.4px)]"
              >
                <PriceProductCard row={row} className="h-full w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {canNavigate ? (
        <div
          className="mt-2 hidden items-center justify-center gap-1.5 lg:flex"
          role="tablist"
          aria-label="صفحه‌بندی محصولات"
        >
          {rows.map((row, index) => (
            <button
              key={row.key}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`رفتن به اسلاید ${index + 1}`}
              onClick={() => scrollTo(index)}
              className={cn(
                'rounded-full transition-colors',
                index === activeIndex
                  ? 'h-2.5 w-10 bg-primary shadow-sm shadow-primary/20'
                  : 'h-2.5 w-2.5 bg-border hover:bg-muted-foreground'
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
