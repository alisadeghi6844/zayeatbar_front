import {
  BrowseCatalogFiltersAside,
  BrowseContainer,
  BrowseFilterSection,
  BrowseListingBody,
  BrowseListingSkeletonCard,
  BrowsePageShell,
  BrowseResultsGrid,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import { ListingsCatalogSidebarFooter } from '@/features/browse-layout/listings-catalog-sidebar-footer';
import {
  HorizontalChipsSlider,
  HorizontalChipsSliderSlide,
} from '@/shared/components/common/horizontal-chips-slider';
import { SlidersHorizontal } from 'lucide-react';

export default function BuyersLoading() {
  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <div className="flex min-h-0 flex-1 flex-col lg:hidden">
          <BrowseResultsToolbar className="mb-3 max-w-full">
            <div className="min-w-0 max-w-full flex-1 overflow-hidden ps-1 sm:ps-2">
              <HorizontalChipsSlider syncKey="buyers-loading">
                <HorizontalChipsSliderSlide key="filter-entry">
                  <span className="inline-flex h-8 items-center gap-1 rounded-full border border-border/85 bg-muted/45 px-3 text-xs font-bold text-foreground shadow-sm">
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                    <span>فیلتر</span>
                  </span>
                </HorizontalChipsSliderSlide>
              </HorizontalChipsSlider>
            </div>
          </BrowseResultsToolbar>
          <BrowseResultsGrid className="[@media(min-width:1201px)]:grid-cols-3">
            {['s1', 's2', 's3', 's4', 's5', 's6'].map((key) => (
              <BrowseListingSkeletonCard key={key} />
            ))}
          </BrowseResultsGrid>
        </div>
        <div className="hidden min-h-0 flex-1 lg:flex">
          <BrowseListingBody
            className="min-h-0 flex-1 gap-3 lg:gap-4"
            filters={
              <BrowseCatalogFiltersAside sidebarFooter={<ListingsCatalogSidebarFooter />}>
                <BrowseFilterSection title="جستجو">
                  <div className="space-y-2" aria-hidden>
                    <div className="h-[34px] w-full animate-pulse rounded-[10px] bg-muted/75" />
                    <div className="h-8 w-full animate-pulse rounded-lg bg-muted/60" />
                  </div>
                </BrowseFilterSection>
              </BrowseCatalogFiltersAside>
            }
            toolbar={
              <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
                <div className="h-7 w-28 animate-pulse rounded-full bg-muted/70" />
              </BrowseResultsToolbar>
            }
          >
            <BrowseResultsGrid className="[@media(min-width:1201px)]:grid-cols-3">
              {['s1', 's2', 's3', 's4', 's5', 's6'].map((key) => (
                <BrowseListingSkeletonCard key={key} />
              ))}
            </BrowseResultsGrid>
          </BrowseListingBody>
        </div>
      </BrowseContainer>
    </BrowsePageShell>
  );
}
