'use client';

import { ROUTES } from '@/constants';
import { cn } from '@/utils';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

export const SCRAP_CALCULATOR_BANNER_IMAGES = {
  home: '/images/Gemini_Generated_Image_5sh7245sh7245sh7.png',
  prices: '/images/cal-image/banner.png',
} as const;

type ScrapPricesCalculatorBannerProps = {
  className?: string;
  imageSrc?: string;
  layout?: 'card' | 'strip';
};

export function ScrapPricesCalculatorBanner({
  className,
  imageSrc = SCRAP_CALCULATOR_BANNER_IMAGES.home,
  layout = 'card',
}: ScrapPricesCalculatorBannerProps) {
  const [stripLoaded, setStripLoaded] = useState(false);

  if (layout === 'strip') {
    return (
      <Link
        href={ROUTES.SCRAP_PRICE_CALCULATOR}
        className={cn(
          'mt-[60px] flex w-full justify-center overflow-hidden rounded-xl transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
          className
        )}
        aria-label="ماشین‌حساب قیمت ضایعات"
      >
        <div
          className={cn(
            'relative max-w-full shrink-0',
            'w-[min(96%,1040px)]',
            'max-sm:h-[min(58vw,268px)] max-sm:w-full max-sm:max-w-none',
            'sm:h-auto'
          )}
        >
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-0 z-0 rounded-xl bg-gradient-to-br from-muted via-secondary/50 to-muted',
              'motion-safe:animate-pulse',
              'transition-opacity duration-500 ease-out',
              stripLoaded ? 'opacity-0' : 'opacity-100'
            )}
          />
          <Image
            src={imageSrc}
            alt="ماشین‌حساب قیمت ضایعات"
            width={1040}
            height={260}
            sizes="(max-width: 640px) 100vw, 1040px"
            quality={82}
            placeholder="empty"
            loading="lazy"
            decoding="async"
            onLoadingComplete={() => setStripLoaded(true)}
            onError={() => setStripLoaded(true)}
            className={cn(
              'z-[1] rounded-xl transition-opacity duration-500 ease-out',
              'max-sm:absolute max-sm:inset-0 max-sm:h-full max-sm:w-full max-sm:object-cover max-sm:object-center',
              'sm:relative sm:h-auto sm:w-full sm:object-contain sm:object-center',
              stripLoaded ? 'opacity-100' : 'opacity-0'
            )}
          />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={ROUTES.SCRAP_PRICE_CALCULATOR}
      className={cn(
        'relative block w-full overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_10px_24px_rgba(15,23,42,0.05)]',
        'max-[997px]:border-0 max-[997px]:bg-transparent max-[997px]:shadow-none',
        'transition-shadow hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 max-[997px]:hover:shadow-none',
        'aspect-[16/10] max-[997px]:min-h-[200px]',
        'min-[998px]:aspect-auto min-[998px]:h-full min-[998px]:min-h-[320px]',
        className
      )}
      aria-label="ماشین‌حساب قیمت ضایعات"
    >
      <Image
        src={imageSrc}
        alt="ماشین‌حساب قیمت ضایعات"
        fill
        className="rounded-xl object-contain object-center p-2 max-[997px]:p-0"
        sizes="(max-width: 997px) 100vw, 50vw"
      />
    </Link>
  );
}
