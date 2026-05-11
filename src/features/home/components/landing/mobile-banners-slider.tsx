'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useState } from 'react';

export type MobileBannerSlide = {
  id: string;
  src: string;
  name: string;
};

type MobileBannersSliderProps = {
  items: MobileBannerSlide[];
  onRequestBanner?: () => void;
};

function BannerRegisterPlaceholder({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex min-h-[160px] w-full cursor-pointer items-center justify-center rounded-md border border-dashed border-border bg-background/40 text-center transition hover:bg-background max-sm:min-h-[118px]"
      aria-label="ثبت بنر ویژه"
    >
      <div className="flex flex-col items-center justify-center gap-2 px-4 max-sm:gap-1.5 max-sm:px-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary max-sm:h-9 max-sm:w-9">
          <ImagePlus className="h-6 w-6 max-sm:h-4.5 max-sm:w-4.5" />
        </div>
        <div className="text-sm font-extrabold text-foreground max-sm:text-[12px]">
          + ثبت بنر ویژه
        </div>
        <div className="text-[11px] text-muted-foreground max-sm:text-[10px]">
          برای رزرو این جایگاه کلیک کنید
        </div>
      </div>
    </button>
  );
}

function MobileBannersCarousel({ items }: { items: MobileBannerSlide[] }) {
  const slideCount = items.length;
  const itemsReinitKey = useMemo(() => items.map((i) => i.id).join(','), [items]);

  const emblaOptions = useMemo(() => {
    void itemsReinitKey;
    return {
      axis: 'x' as const,
      direction: 'rtl' as const,
      loop: false,
      align: 'start' as const,
      containScroll: slideCount > 1 ? ('trimSnaps' as const) : undefined,
      dragFree: true,
      slidesToScroll: 1,
    };
  }, [slideCount, itemsReinitKey]);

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
  }, [emblaApi, emblaOptions]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <div className="relative">
      <div
        ref={emblaRef}
        className="overflow-hidden [-webkit-tap-highlight-color:transparent]"
        dir="rtl"
      >
        <div className="flex w-full touch-pan-x">
          {items.map(({ id, src, name }) => (
            <div
              key={id}
              className="relative min-w-0 w-full flex-[0_0_100%] shrink-0 grow-0 rounded-md overflow-hidden bg-secondary"
            >
              <div className="relative min-h-[160px] w-full max-sm:min-h-[118px]">
                <Image
                  src={src}
                  alt={name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 998px) 100vw, 512px"
                  unoptimized
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/5 to-black/50" />
              <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 max-sm:right-2 max-sm:bottom-2 max-sm:left-2">
                <div className="truncate text-[11px] font-semibold text-white max-sm:text-[10px]">
                  {name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {canNavigate ? (
        <>
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="اسلاید قبلی"
            className="absolute right-2 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm md:flex min-[998px]:h-9 min-[998px]:w-9"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="اسلاید بعدی"
            className="absolute left-2 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm md:flex min-[998px]:h-9 min-[998px]:w-9"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </>
      ) : null}

      {canNavigate ? (
        <div className="mt-3 flex items-center justify-center gap-2 max-sm:mt-2 max-sm:gap-1.5">
          {items.map(({ id }, idx) => {
            const active = idx === activeIndex;
            return (
              <span
                key={`dot-${id}`}
                className={`h-1.5 w-6 rounded-full transition-colors max-sm:h-1 max-sm:w-5 ${
                  active ? 'bg-primary' : 'bg-muted-foreground/25'
                }`}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function MobileBannersSlider({ items, onRequestBanner }: MobileBannersSliderProps) {
  if (items.length === 0) {
    return <BannerRegisterPlaceholder onClick={onRequestBanner} />;
  }
  return <MobileBannersCarousel items={items} />;
}
