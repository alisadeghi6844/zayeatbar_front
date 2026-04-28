'use client';

import {
  HorizontalChipsSlider,
  HorizontalChipsSliderSlide,
} from '@/shared/components/common/horizontal-chips-slider';
import { cn } from '@/utils';
import { X } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

export type AppliedFilterChip = {
  id: string;
  label: string;
  href: string;
  ariaRemove: string;
};

export function AppliedFilterChips({ chips }: { chips: AppliedFilterChip[] }) {
  const syncKey = useMemo(() => chips.map((c) => c.id).join('|'), [chips]);
  if (chips.length === 0) return null;

  return (
    <section className="min-w-0 max-w-full" aria-label="فیلترهای اعمال‌شده">
      <HorizontalChipsSlider syncKey={syncKey}>
        {chips.map((c) => (
          <HorizontalChipsSliderSlide key={c.id}>
            <span className="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-muted/50 py-0.5 pe-0.5 ps-2 text-xs font-semibold text-foreground shadow-sm">
              <span className="max-w-[min(280px,55vw)] truncate sm:max-w-[min(320px,50vw)]">
                {c.label}
              </span>
              <Link
                href={c.href}
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors',
                  'hover:bg-destructive/10 hover:text-destructive',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                )}
                aria-label={c.ariaRemove}
              >
                <X className="size-3.5" aria-hidden />
              </Link>
            </span>
          </HorizontalChipsSliderSlide>
        ))}
      </HorizontalChipsSlider>
    </section>
  );
}
