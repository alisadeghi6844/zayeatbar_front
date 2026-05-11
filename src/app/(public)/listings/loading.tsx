import {
  BrowseCatalogFiltersAside,
  BrowseContainer,
  BrowseFilterCategoryTreeSkeleton,
  BrowseFilterSection,
  BrowseListingBody,
  BrowseListingSkeletonCard,
  BrowsePageShell,
  BrowseResultsGrid,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import { ListingsCatalogSidebarFooter } from '@/features/browse-layout/listings-catalog-sidebar-footer';

const categoryFilterTreeClass = 'category-filter-scroll min-h-0 min-w-0';

function ListingsCatalogToolbarSkeleton() {
  return (
    <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
      <div
        className="min-w-0 shrink-0 w-[min(100%,15rem)] max-w-[260px] sm:w-[min(100%,17rem)] sm:max-w-[300px] lg:max-w-[320px]"
        aria-hidden
      >
        <div className="h-10 w-full animate-pulse rounded-xl bg-muted/75" />
      </div>
      <div className="flex min-w-0 max-w-full flex-1 flex-nowrap items-center justify-end gap-x-2 gap-y-2 ps-1 sm:ps-2 md:ps-2.5">
        <div className="min-w-0 max-w-full min-h-0 flex-[1_1_0%] basis-0 overflow-hidden">
          <div
            className="flex flex-nowrap items-center gap-1.5 overflow-x-hidden pb-0.5"
            aria-hidden
          >
            <div className="h-7 w-[4.5rem] shrink-0 animate-pulse rounded-full bg-muted/65" />
            <div className="h-7 w-[5.25rem] shrink-0 animate-pulse rounded-full bg-muted/60" />
            <div className="h-7 w-[6rem] shrink-0 animate-pulse rounded-full bg-muted/55" />
          </div>
        </div>
        <div className="inline-flex shrink-0 items-center">
          <div className="h-10 w-[130px] shrink-0 animate-pulse rounded-md border border-border/60 bg-muted/40 sm:w-[138px]" />
        </div>
      </div>
    </BrowseResultsToolbar>
  );
}

function ListingsCatalogToolbarMobileSkeleton() {
  return (
    <BrowseResultsToolbar className="mb-3 max-w-full">
      <div className="min-w-0 max-w-full flex-1 overflow-hidden ps-1 sm:ps-2" aria-hidden>
        <div className="flex items-center gap-1.5 overflow-hidden pb-0.5">
          <div className="h-8 w-[68px] shrink-0 animate-pulse rounded-full border border-border/70 bg-muted/55" />
          <div className="h-8 w-[94px] shrink-0 animate-pulse rounded-full border border-border/70 bg-muted/45" />
          <div className="h-8 w-[110px] shrink-0 animate-pulse rounded-full border border-border/70 bg-muted/40" />
        </div>
      </div>
    </BrowseResultsToolbar>
  );
}

function ListingsCatalogFiltersSkeleton() {
  return (
    <BrowseCatalogFiltersAside sidebarFooter={<ListingsCatalogSidebarFooter />}>
      <BrowseFilterSection title="دسته‌بندی" className="px-3">
        <div className={categoryFilterTreeClass}>
          <BrowseFilterCategoryTreeSkeleton rows={9} compact />
        </div>
      </BrowseFilterSection>
      <BrowseFilterSection title="شهر / استان">
        <div className="space-y-2" aria-hidden>
          <div className="h-[34px] w-full animate-pulse rounded-[10px] bg-muted/75" />
          <div className="h-[34px] w-full animate-pulse rounded-[10px] bg-muted/60" />
        </div>
      </BrowseFilterSection>
      <div className="border-b border-border/85 px-[18px] py-4 last:border-b-0">
        <div className="mb-3 h-3.5 w-24 animate-pulse rounded bg-muted/70" aria-hidden />
        <div className="space-y-2">
          <div className="h-9 w-full animate-pulse rounded-lg bg-muted/50" />
          <div className="h-9 w-full animate-pulse rounded-lg bg-muted/50" />
        </div>
      </div>
      <div className="border-b border-border/85 px-[18px] py-4 last:border-b-0">
        <div className="mb-3 h-3.5 w-32 animate-pulse rounded bg-muted/70" aria-hidden />
        <div className="h-20 w-full animate-pulse rounded-lg bg-muted/45" />
      </div>
    </BrowseCatalogFiltersAside>
  );
}

export default function ListingsLoading() {
  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <div className="flex min-h-0 flex-1 flex-col lg:hidden">
          <ListingsCatalogToolbarMobileSkeleton />
          <BrowseResultsGrid>
            {['s1', 's2', 's3', 's4', 's5', 's6'].map((key) => (
              <BrowseListingSkeletonCard key={key} />
            ))}
          </BrowseResultsGrid>
        </div>

        <div className="hidden min-h-0 flex-1 lg:flex">
          <BrowseListingBody
            className="min-h-0 flex-1 gap-3 lg:gap-4"
            filters={<ListingsCatalogFiltersSkeleton />}
            toolbar={<ListingsCatalogToolbarSkeleton />}
          >
            <BrowseResultsGrid>
              {['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'].map((key) => (
                <BrowseListingSkeletonCard key={key} />
              ))}
            </BrowseResultsGrid>
          </BrowseListingBody>
        </div>
      </BrowseContainer>
    </BrowsePageShell>
  );
}
