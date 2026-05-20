'use client';

import {
  getListingCategoryBreadcrumbSegments,
  listingCategoryFilterHref,
} from '@/features/listing-detail/lib/listing-category-breadcrumb';
import type { Listing } from '@/types';
import { cn } from '@/utils';
import Link from 'next/link';

type ListingCategoryBreadcrumbProps = {
  listing: Listing;
  className?: string;
  /** استایل لینک‌ها (مثلاً رنگ پایه موبایل) */
  linkClassName?: string;
};

export function ListingCategoryBreadcrumb({
  listing,
  className,
  linkClassName,
}: ListingCategoryBreadcrumbProps) {
  const segments = getListingCategoryBreadcrumbSegments(listing);

  if (segments.length === 0) {
    return (
      <span className={cn('text-muted-foreground', className)} dir="rtl">
        —
      </span>
    );
  }

  return (
    <nav aria-label="دسته‌بندی" className={cn('flex flex-wrap items-center', className)} dir="rtl">
      {segments.map((seg, i) => {
        const isLast = i === segments.length - 1;
        return (
          <span key={`${seg.id}-${i}`} className="inline-flex min-w-0 max-w-full items-center">
            {i > 0 ? (
              <span className="mx-1 shrink-0 select-none text-muted-foreground/75" aria-hidden>
                /
              </span>
            ) : null}
            <Link
              href={listingCategoryFilterHref(listing, seg)}
              className={cn(
                'min-w-0 truncate font-semibold transition-colors hover:text-primary',
                isLast ? 'text-primary' : 'text-foreground',
                linkClassName
              )}
            >
              {seg.name}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
