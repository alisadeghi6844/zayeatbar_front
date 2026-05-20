'use client';

import {
  BrowseContainer,
  BrowseListingBody,
  BrowsePageShell,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import { useScrollCatalogResultsToTop } from '@/features/browse-layout/hooks/use-scroll-catalog-results-to-top';
import type { MarketUsersCatalogQuery } from '@/features/market-users-catalog/lib/market-users-catalog-query';
import {
  marketCatalogUserTypeLabelFa,
  marketUsersCatalogFilterHref,
  marketUsersCatalogQueryStableKey,
  mergeMarketUsersCatalogQuery,
} from '@/features/market-users-catalog/lib/market-users-catalog-query';
import { MarketUsersAppliedFilterChips } from '@/features/market-users-catalog/market-users-applied-filter-chips';
import { MarketUsersCatalogFilters } from '@/features/market-users-catalog/market-users-catalog-filters';
import { MarketUsersInfiniteScroll } from '@/features/market-users-catalog/market-users-infinite-scroll';
import { MarketUsersMobileFiltersPage } from '@/features/market-users-catalog/market-users-mobile-filters-page';
import type {
  MarketUserSide,
  PublicMarketUser,
  PublicMarketUsersMeta,
} from '@/lib/public-market-users-fetch';
import {
  HorizontalChipsSlider,
  HorizontalChipsSliderSlide,
} from '@/shared/components/common/horizontal-chips-slider';
import { Button } from '@/ui/button';
import { cn } from '@/utils';
import { SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  side: MarketUserSide;
  users: PublicMarketUser[];
  meta: PublicMarketUsersMeta;
  query: MarketUsersCatalogQuery;
};

const SEARCH_DEBOUNCE_MS = 1500;

export function MarketUsersCatalogClient({ side, users, meta, query }: Props) {
  const router = useRouter();
  const mobileResultsScrollRef = useRef<HTMLDivElement>(null);
  const desktopResultsScrollRef = useRef<HTMLDivElement>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState(() => query.search ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => query.search ?? '');

  useEffect(() => {
    const next = query.search ?? '';
    setSearchDraft(next);
    setDebouncedSearch(next);
  }, [query.search]);

  useEffect(() => {
    if (isMobileFiltersOpen) return;
    const id = window.setTimeout(() => {
      setDebouncedSearch(searchDraft.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [searchDraft, isMobileFiltersOpen]);

  useEffect(() => {
    if (isMobileFiltersOpen) return;
    const normalized = debouncedSearch.trim() || undefined;
    const current = query.search?.trim() || undefined;
    if (normalized === current) return;
    router.replace(marketUsersCatalogFilterHref(side, query, { search: normalized, page: 1 }));
  }, [debouncedSearch, isMobileFiltersOpen, query, router, side]);

  const fetchQuery = useMemo(
    () => mergeMarketUsersCatalogQuery(query, { search: debouncedSearch.trim() || undefined }),
    [query, debouncedSearch]
  );
  const catalogResultsKey = useMemo(
    () => marketUsersCatalogQueryStableKey(fetchQuery),
    [fetchQuery]
  );
  useScrollCatalogResultsToTop(catalogResultsKey, mobileResultsScrollRef, desktopResultsScrollRef);
  const mobileChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; href: string; ariaRemove: string }> = [];
    if (query.search?.trim()) {
      chips.push({
        id: 'search',
        label: `جستجو: ${query.search.trim()}`,
        href: marketUsersCatalogFilterHref(side, query, { search: undefined, page: 1 }),
        ariaRemove: 'حذف فیلتر جستجو',
      });
    }
    if (query.userType) {
      const userTypeLabel = marketCatalogUserTypeLabelFa(query.userType);
      chips.push({
        id: 'userType',
        label: `نوع: ${userTypeLabel}`,
        href: marketUsersCatalogFilterHref(side, query, { userType: undefined, page: 1 }),
        ariaRemove: `حذف فیلتر نوع کاربر ${userTypeLabel}`,
      });
    }
    return chips;
  }, [query, side]);
  const applySearchFromModal = () => {
    const normalized = searchDraft.trim() || undefined;
    setDebouncedSearch(normalized ?? '');
    router.push(marketUsersCatalogFilterHref(side, query, { search: normalized, page: 1 }));
  };

  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <div className="flex min-h-0 flex-1 flex-col lg:hidden">
          <BrowseResultsToolbar className="mb-3 max-w-full">
            <div className="min-w-0 max-w-full flex-1 overflow-hidden ps-1 sm:ps-2">
              <section className="min-w-0 max-w-full" aria-label="فیلترهای کاربران">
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
            <MarketUsersInfiniteScroll
              side={side}
              initialUsers={users}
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
            filters={
              <MarketUsersCatalogFilters
                side={side}
                query={query}
                searchDraft={searchDraft}
                onSearchDraftChange={setSearchDraft}
              />
            }
            toolbar={
              <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
                <div className="flex min-w-0 max-w-full flex-1 flex-nowrap items-center justify-end gap-x-2 gap-y-2 ps-1 sm:ps-2 md:ps-2.5">
                  <div className="min-w-0 max-w-full min-h-0 flex-[1_1_0%] basis-0 overflow-hidden">
                    <MarketUsersAppliedFilterChips side={side} query={query} />
                  </div>
                </div>
              </BrowseResultsToolbar>
            }
          >
            <MarketUsersInfiniteScroll
              side={side}
              initialUsers={users}
              initialMeta={meta}
              query={query}
              fetchQuery={fetchQuery}
              intersectionRootRef={desktopResultsScrollRef}
            />
          </BrowseListingBody>
        </div>
      </BrowseContainer>
      <MarketUsersMobileFiltersPage
        side={side}
        query={query}
        open={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
        searchDraft={searchDraft}
        onSearchDraftChange={setSearchDraft}
        onApplySearch={applySearchFromModal}
      />
    </BrowsePageShell>
  );
}
