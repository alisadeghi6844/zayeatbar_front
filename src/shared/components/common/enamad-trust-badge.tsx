'use client';

import { cn } from '@/utils';

type EnamadTrustBadgeProps = {
  className?: string;
  imageClassName?: string;
};

export function EnamadTrustBadge({ className, imageClassName }: EnamadTrustBadgeProps) {
  return (
    <a
      href="https://trustseal.enamad.ir/?id=6154712&Code=HYsKn03k9YCjFQkKWHVw91xbrTkChGZA"
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="origin"
      className={cn(
        'inline-flex items-center justify-center rounded-xl border border-border/70 bg-card/70 p-1.5',
        className
      )}
      aria-label="اعتبار اینماد"
    >
      <img
        referrerPolicy="origin"
        src="https://trustseal.enamad.ir/logo.aspx?id=6154712&Code=HYsKn03k9YCjFQkKWHVw91xbrTkChGZA"
        alt="نماد اعتماد الکترونیکی"
        className={cn('h-16 w-auto max-w-full cursor-pointer sm:h-[72px]', imageClassName)}
        decoding="async"
      />
    </a>
  );
}
