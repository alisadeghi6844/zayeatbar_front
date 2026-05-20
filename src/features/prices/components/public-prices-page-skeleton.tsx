import { Skeleton } from '@/shared/components/loading-skeleton';
import { cn } from '@/utils';

function Shimmer({ className }: { className?: string }) {
  return <Skeleton className={cn('bg-muted/85', className)} />;
}

const CAROUSEL_PLACEHOLDER_KEYS = ['c1', 'c2', 'c3', 'c4', 'c5'] as const;

function PriceCardRowSkeleton() {
  return (
    <div
      className="flex h-full min-w-0 shrink-0 flex-col overflow-hidden rounded-lg border border-border/70 bg-background p-2 shadow-sm sm:rounded-xl sm:p-3"
      aria-hidden
    >
      <div className="mb-2 flex items-start gap-2">
        <Shimmer className="h-9 w-9 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1 space-y-2 pt-0.5">
          <Shimmer className="h-3.5 w-[85%]" />
          <Shimmer className="h-2.5 w-24" />
        </div>
      </div>
      <div className="mb-2 space-y-2 rounded-lg border border-border/40 bg-secondary/20 px-2.5 py-2">
        <div className="flex items-center justify-between gap-2">
          <Shimmer className="h-2.5 w-12" />
          <Shimmer className="h-3 w-20" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border/30 pt-2">
          <Shimmer className="h-2.5 w-10" />
          <Shimmer className="h-3 w-16" />
        </div>
      </div>
      <Shimmer className="mt-auto h-6 w-full rounded-md" />
    </div>
  );
}

export function PublicPricesPageSkeleton() {
  return (
    <div className="flex flex-col gap-0" aria-busy="true" aria-label="در حال بارگذاری قیمت‌ها">
      <header className="mb-3 sm:mb-6" aria-hidden>
        <Shimmer className="hidden h-4 w-48 sm:block" />
        <Shimmer className="h-8 w-56 sm:h-9 sm:w-64" />
      </header>

      <div className="mb-4 max-sm:-mx-4 max-sm:mb-3 sm:mb-5" aria-hidden>
        <div className="max-sm:p-px">
          <div className="flex max-sm:flex-nowrap max-sm:gap-1.5 max-sm:overflow-x-auto max-sm:pb-1 max-sm:scroll-smooth max-sm:snap-x max-sm:snap-mandatory sm:mx-auto sm:max-w-3xl sm:flex-wrap sm:justify-center sm:gap-1.5 sm:rounded-2xl sm:border sm:border-border/70 sm:bg-gradient-to-b sm:from-secondary/40 sm:via-secondary/25 sm:to-secondary/15 sm:p-2 category-filter-scroll">
            <div className="flex max-sm:snap-center max-sm:shrink-0 max-sm:min-h-9 max-sm:items-center max-sm:gap-2 max-sm:rounded-xl max-sm:px-2.5 max-sm:py-1.5 sm:min-h-[3rem] sm:px-4 sm:py-2.5">
              <Shimmer className="h-4 w-4 shrink-0 rounded-md sm:h-5 sm:w-5" />
              <Shimmer className="h-3.5 w-14 sm:h-4 sm:w-20" />
              <Shimmer className="h-4 w-7 rounded-md sm:h-5 sm:w-8" />
            </div>
            <div className="flex max-sm:snap-center max-sm:shrink-0 max-sm:min-h-9 max-sm:items-center max-sm:gap-2 max-sm:rounded-xl max-sm:px-2.5 max-sm:py-1.5 sm:min-h-[3rem] sm:px-4 sm:py-2.5">
              <Shimmer className="h-4 w-4 shrink-0 rounded-md sm:h-5 sm:w-5" />
              <Shimmer className="h-3.5 w-12 sm:h-4 sm:w-16" />
              <Shimmer className="h-4 w-7 rounded-md sm:h-5 sm:w-8" />
            </div>
          </div>
        </div>
      </div>

      <section className="mb-3 sm:mb-5" aria-hidden>
        <div className="relative ml-auto w-full max-w-full md:max-w-[50%]">
          <Shimmer className="h-11 w-full rounded-lg sm:h-9" />
        </div>
      </section>

      <p className="mb-1 hidden justify-end sm:flex" aria-hidden>
        <Shimmer className="h-2.5 w-44 sm:w-52" />
      </p>

      <section className="relative mt-3 w-full sm:mt-4" aria-hidden>
        <div className="flex w-full gap-1.5 overflow-hidden pb-1 sm:gap-2" dir="rtl">
          {CAROUSEL_PLACEHOLDER_KEYS.map((key) => (
            <div
              key={key}
              className="min-w-0 shrink-0 max-sm:flex-[0_0_calc((100%-6px)/1.25)] sm:flex-[0_0_calc((100%-8px)/1.5)] md:flex-[0_0_calc((100%-16px)/3)] lg:flex-[0_0_calc(20%-6.4px)]"
            >
              <div className="min-h-[188px]">
                <PriceCardRowSkeleton />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 mb-0 md:hidden" aria-hidden>
        <Shimmer className="aspect-[2/1] min-h-[190px] w-full rounded-xl" />
      </div>
      <div className="mx-auto mt-[60px] hidden w-full justify-center md:flex" aria-hidden>
        <Shimmer className="h-[120px] w-[min(96%,1040px)] max-w-full rounded-xl" />
      </div>
    </div>
  );
}
