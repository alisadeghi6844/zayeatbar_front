'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';

type CategorySliderItem = {
  id: string;
  name: string;
  href: string;
  imageSrc: string | null;
};

type CategoryMobileSliderProps = {
  items: CategorySliderItem[];
};

const AUTO_SCROLL_MS = 10000;

export function CategoryMobileSlider({ items }: CategoryMobileSliderProps) {
  const emblaOptions = useMemo(
    () => ({
      axis: 'x' as const,
      direction: 'rtl' as const,
      loop: false,
      align: 'start' as const,
      containScroll: items.length > 1 ? ('trimSnaps' as const) : undefined,
      dragFree: true,
      skipSnaps: true,
      slidesToScroll: 1,
    }),
    [items.length]
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(emblaOptions, []);

  useEffect(() => {
    if (!emblaApi || items.length <= 1) return;
    emblaApi.reInit(emblaOptions);
    emblaApi.scrollTo(0, true);
  }, [emblaApi, emblaOptions, items.length]);

  useEffect(() => {
    if (!emblaApi || items.length <= 1) return;
    const interval = window.setInterval(() => {
      emblaApi.scrollNext();
    }, AUTO_SCROLL_MS);
    return () => window.clearInterval(interval);
  }, [emblaApi, items.length]);

  return (
    <div className="overflow-hidden" ref={emblaRef} dir="rtl">
      <div className="flex gap-2">
        {items.map((category) => (
          <div key={category.id} className="min-w-0 flex-[0_0_160px] sm:flex-[0_0_180px]">
            <Link
              href={category.href}
              prefetch={false}
              aria-label={`مشاهدهٔ آگهی‌ها در دستهٔ ${category.name}`}
              className="block cursor-pointer overflow-hidden rounded-lg border border-border bg-card shadow-sm"
            >
              <div className="relative h-[80px] sm:h-[110px] overflow-hidden bg-secondary">
                {category.imageSrc ? (
                  <img
                    src={category.imageSrc}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : null}
              </div>
              <div className="p-2 sm:p-3 text-center">
                <span className="block truncate text-[11px] sm:text-[14px] font-bold text-foreground">
                  {category.name}
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
