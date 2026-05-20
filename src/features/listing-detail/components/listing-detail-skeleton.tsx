import { Skeleton } from '@/shared/components/loading-skeleton';
import { cn } from '@/utils';

function Shimmer({ className }: { className?: string }) {
  return <Skeleton className={cn('bg-muted/80', className)} />;
}

function ListingDetailSidebarSkeleton() {
  return (
    <aside className="min-w-0 space-y-6" aria-hidden>
      <section className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-sm">
        <header className="flex items-center gap-4">
          <Shimmer className="size-16 shrink-0 rounded-xl" />
          <span className="block min-w-0 flex-1 space-y-2">
            <Shimmer className="h-5 w-32" />
            <Shimmer className="h-4 w-24" />
          </span>
        </header>
        <span className="block space-y-3">
          <Shimmer className="h-4 w-40" />
          <Shimmer className="h-11 w-full rounded-md" />
          <Shimmer className="h-11 w-full rounded-md" />
        </span>
        <Shimmer className="h-28 w-full rounded-md" />
        <Shimmer className="h-32 w-full rounded-md" />
      </section>
    </aside>
  );
}

function ListingDetailMainCardSkeleton() {
  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-6" aria-hidden>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Shimmer className="h-6 w-24 rounded-full" />
        <Shimmer className="h-4 w-20" />
      </header>

      <article className="mb-6 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.28fr)] lg:gap-[14px]">
        <Shimmer className="aspect-[4/3] w-full rounded-lg lg:aspect-auto lg:min-h-[280px]" />
        <span className="block space-y-4">
          <Shimmer className="h-8 w-full max-w-lg" />
          <span className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(['info-a', 'info-b', 'info-c', 'info-d', 'info-e', 'info-f'] as const).map((key) => (
              <span key={key} className="block space-y-2">
                <Shimmer className="h-3 w-16" />
                <Shimmer className="h-5 w-28" />
              </span>
            ))}
          </span>
        </span>
      </article>

      <footer className="space-y-3 border-t border-border/60 pt-6">
        <Shimmer className="h-5 w-32" />
        <Shimmer className="h-4 w-full" />
        <Shimmer className="h-4 w-full" />
        <Shimmer className="h-4 w-4/5" />
      </footer>
    </section>
  );
}

function ListingDetailRelatedSliderSkeleton() {
  return (
    <section className="bg-card py-10 md:py-12" aria-hidden>
      <span className="mx-auto block w-full max-w-[1280px] px-4 md:px-6">
        <Shimmer className="mb-5 h-7 w-40" />
        <ul className="flex list-none gap-3 overflow-hidden">
          {['r1', 'r2', 'r3', 'r4'].map((key) => (
            <li
              key={key}
              className="h-[292px] w-[200px] shrink-0 overflow-hidden rounded-lg border border-border/60 sm:w-[232px]"
            >
              <Shimmer className="h-[114px] w-full rounded-none sm:h-[124px]" />
              <span className="block space-y-2 p-3">
                <Shimmer className="h-4 w-full" />
                <Shimmer className="h-3 w-3/4" />
                <Shimmer className="mt-4 h-4 w-1/2" />
              </span>
            </li>
          ))}
        </ul>
      </span>
    </section>
  );
}

function ListingDetailMobileSkeleton() {
  return (
    <span className="block px-4 pb-8 pt-[calc(3.5rem+1rem)] md:hidden" aria-hidden>
      <Shimmer className="mb-4 aspect-[4/3] w-full rounded-lg" />
      <Shimmer className="mb-2 h-7 w-full" />
      <Shimmer className="mb-4 h-4 w-2/3" />
      <span className="block space-y-3 rounded-md bg-secondary p-5">
        {(['m-a', 'm-b', 'm-c', 'm-d'] as const).map((key) => (
          <span key={key} className="flex items-center justify-between gap-3">
            <Shimmer className="h-4 w-24" />
            <Shimmer className="h-4 w-20" />
          </span>
        ))}
      </span>
      <Shimmer className="fixed inset-x-0 bottom-0 z-50 h-14 w-full rounded-none" />
    </span>
  );
}

export function ListingDetailPageSkeleton() {
  return (
    <span className="block overflow-x-hidden bg-background" aria-busy="true">
      <ListingDetailMobileSkeleton />

      <span className="hidden px-4 py-8 sm:px-6 md:block lg:py-10">
        <span className="mx-auto block w-full max-w-[1280px]">
          <span className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
            <ListingDetailMainCardSkeleton />
            <ListingDetailSidebarSkeleton />
          </span>
        </span>
      </span>

      <ListingDetailRelatedSliderSkeleton />
    </span>
  );
}
