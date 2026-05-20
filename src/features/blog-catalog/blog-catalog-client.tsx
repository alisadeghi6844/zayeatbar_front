'use client';

import { buildBlogAppliedFilterChips } from '@/features/blog-catalog/blog-applied-filter-chips';
import { BlogInfiniteScroll } from '@/features/blog-catalog/blog-infinite-scroll';
import { BlogMobileFiltersPage } from '@/features/blog-catalog/blog-mobile-filters-page';
import {
  type BlogCatalogQuery,
  type BlogCatalogSort,
  blogCatalogFilterHref,
  blogCatalogQueryStableKey,
  mergeBlogCatalogQuery,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  BrowseContainer,
  BrowseListingBody,
  BrowsePageShell,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import { useScrollCatalogResultsToTop } from '@/features/browse-layout/hooks/use-scroll-catalog-results-to-top';
import type { PublicBlogPost, PublicBlogPostsMeta } from '@/lib/public-blog-fetch';
import { AppliedFilterChips } from '@/shared/components/common/applied-filter-chips';
import {
  HorizontalChipsSlider,
  HorizontalChipsSliderSlide,
} from '@/shared/components/common/horizontal-chips-slider';
import { MinimalSortSelect } from '@/shared/components/common/minimal-sort-select';
import { cn } from '@/utils';
import { SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type ReactNode, useMemo, useRef, useState } from 'react';

const BLOG_SORT_OPTIONS: Array<{ value: BlogCatalogSort; label: string }> = [
  { value: 'NEWEST', label: 'جدیدترین' },
  { value: 'OLDEST', label: 'قدیمی‌ترین' },
];

type Props = {
  posts: PublicBlogPost[];
  meta: PublicBlogPostsMeta;
  query: BlogCatalogQuery;
  filters: ReactNode;
};

export function BlogCatalogClient({ posts, meta, query, filters }: Props) {
  const router = useRouter();
  const mobileResultsScrollRef = useRef<HTMLDivElement>(null);
  const desktopResultsScrollRef = useRef<HTMLDivElement>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const fetchQuery = useMemo(() => mergeBlogCatalogQuery(query, {}), [query]);
  const catalogResultsKey = useMemo(() => blogCatalogQueryStableKey(fetchQuery), [fetchQuery]);
  useScrollCatalogResultsToTop(catalogResultsKey, mobileResultsScrollRef, desktopResultsScrollRef);

  const sortSelectValue = useMemo(
    () => BLOG_SORT_OPTIONS.find((o) => o.value === query.sort) ?? BLOG_SORT_OPTIONS[0],
    [query.sort]
  );

  const mobileChips = useMemo(() => buildBlogAppliedFilterChips(query), [query]);

  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <div className="flex min-h-0 flex-1 flex-col lg:hidden">
          <BrowseResultsToolbar className="mb-3 max-w-full shrink-0">
            <div className="min-w-0 max-w-full flex-1 overflow-hidden ps-1 sm:ps-2">
              <section className="min-w-0 max-w-full" aria-label="فیلترهای مقاله">
                <HorizontalChipsSlider syncKey={mobileChips.map((c) => c.id).join('|')}>
                  <HorizontalChipsSliderSlide key="filter-entry">
                    <button
                      type="button"
                      onClick={() => setIsMobileFiltersOpen(true)}
                      className={cn(
                        'inline-flex h-10 items-center gap-1.5 rounded-full border border-border/85 bg-muted/45 px-3.5 text-[13px] font-bold text-foreground shadow-sm',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                      )}
                    >
                      <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden />
                      <span>فیلتر</span>
                    </button>
                  </HorizontalChipsSliderSlide>
                  {mobileChips.map((chip) => (
                    <HorizontalChipsSliderSlide key={chip.id}>
                      <span className="inline-flex h-10 items-center gap-1 rounded-full border border-border/85 bg-muted/45 py-0 pe-0.5 ps-2.5 text-[13px] font-semibold text-foreground shadow-sm">
                        <span className="max-w-[min(240px,58vw)] truncate">{chip.label}</span>
                        <Link
                          href={chip.href}
                          className={cn(
                            'flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors',
                            'hover:bg-destructive/10 hover:text-destructive',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                          )}
                          aria-label={chip.ariaRemove}
                        >
                          <X className="size-4" aria-hidden />
                        </Link>
                      </span>
                    </HorizontalChipsSliderSlide>
                  ))}
                </HorizontalChipsSlider>
              </section>
            </div>
          </BrowseResultsToolbar>
          <div
            ref={mobileResultsScrollRef}
            className="listings-results-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] [-webkit-overflow-scrolling:touch]"
          >
            <BlogInfiniteScroll
              initialPosts={posts}
              initialMeta={meta}
              query={query}
              fetchQuery={fetchQuery}
              intersectionRootRef={mobileResultsScrollRef}
            />
          </div>
        </div>

        <div className="hidden min-h-0 flex-1 lg:flex">
          <BrowseListingBody
            className="min-h-0 flex-1 gap-3 lg:gap-4"
            resultsScrollRef={desktopResultsScrollRef}
            filters={filters}
            toolbar={
              <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
                <div className="flex min-w-0 max-w-full flex-1 flex-nowrap items-center justify-end gap-x-2 gap-y-2 ps-1 sm:ps-2 md:ps-2.5">
                  <div className="min-w-0 max-w-full min-h-0 flex-[1_1_0%] basis-0 overflow-hidden">
                    <AppliedFilterChips chips={mobileChips} />
                  </div>
                  <div className="inline-flex shrink-0 items-center">
                    <MinimalSortSelect<BlogCatalogSort>
                      ariaLabel="مرتب‌سازی مقالات"
                      options={BLOG_SORT_OPTIONS}
                      value={sortSelectValue}
                      onChange={(next) => {
                        router.push(blogCatalogFilterHref(query, { sort: next, page: 1 }));
                      }}
                    />
                  </div>
                </div>
              </BrowseResultsToolbar>
            }
          >
            <BlogInfiniteScroll
              initialPosts={posts}
              initialMeta={meta}
              query={query}
              fetchQuery={fetchQuery}
              intersectionRootRef={desktopResultsScrollRef}
            />
          </BrowseListingBody>
        </div>
      </BrowseContainer>
      <BlogMobileFiltersPage
        query={query}
        open={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
      />
    </BrowsePageShell>
  );
}
