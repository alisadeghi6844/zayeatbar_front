import { Skeleton } from '@/shared/components/loading-skeleton';
import { cn } from '@/utils';
import type { ComponentProps } from 'react';

function Shimmer({ className, style, ...props }: ComponentProps<typeof Skeleton>) {
  return <Skeleton className={cn('bg-muted/80', className)} style={style} {...props} />;
}

const CHART_BAR_HEIGHTS = ['45%', '62%', '38%', '70%', '55%', '48%', '65%'] as const;

export function PriceDetailBreadcrumbSkeleton() {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2" aria-hidden>
      <Shimmer className="h-4 w-12" />
      <Shimmer className="h-3 w-3 rounded-full" />
      <Shimmer className="h-4 w-20" />
      <Shimmer className="h-3 w-3 rounded-full" />
      <Shimmer className="h-4 w-24" />
      <Shimmer className="h-3 w-3 rounded-full" />
      <Shimmer className="h-4 w-32" />
    </nav>
  );
}

export function PriceDetailChartPanelSkeleton({ titleWidth = 'w-24' }: { titleWidth?: string }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8" aria-hidden>
      <Shimmer className={cn('mb-6 h-6', titleWidth)} />
      <ul className="flex h-64 list-none items-end justify-between gap-2 px-1" dir="ltr">
        {CHART_BAR_HEIGHTS.map((height) => (
          <li key={`bar-${height}`} className="flex-1">
            <Shimmer className="w-full max-w-12 rounded-t-md" style={{ height }} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PriceDetailChartPanelsSkeleton() {
  return (
    <span className="block space-y-6" aria-hidden>
      <PriceDetailChartPanelSkeleton titleWidth="w-20" />
      <PriceDetailChartPanelSkeleton titleWidth="w-24" />
    </span>
  );
}

export function PriceDetailChartSkeleton() {
  return (
    <section className="space-y-6" aria-busy="true" aria-label="در حال بارگذاری نمودار">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Shimmer className="h-7 w-44" />
        <p className="flex gap-2">
          <Shimmer className="h-8 w-16 rounded-lg" />
          <Shimmer className="h-8 w-16 rounded-lg" />
          <Shimmer className="h-8 w-16 rounded-lg" />
        </p>
      </header>
      <PriceDetailChartPanelsSkeleton />
    </section>
  );
}

export function PriceDetailHeroSkeleton() {
  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-xl shadow-black/5 sm:p-8"
      aria-hidden
    >
      <span className="absolute top-0 right-0 block h-full w-2 bg-muted/60" />
      <article className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <span className="block flex-1 space-y-3">
          <Shimmer className="h-9 w-4/5 max-w-md sm:h-10" />
          <Shimmer className="h-4 w-40" />
        </span>
        <span className="block rounded-2xl border border-border bg-secondary/30 p-4 md:min-w-[240px]">
          <Shimmer className="mb-2 h-4 w-32" />
          <Shimmer className="h-10 w-36" />
          <Shimmer className="mt-3 h-6 w-28 rounded-md" />
        </span>
      </article>
    </section>
  );
}

export function PriceDetailSidebarSkeleton() {
  return (
    <aside className="w-full shrink-0 lg:w-80" aria-hidden>
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <header className="border-b border-border/60 bg-secondary/40 px-5 py-4 sm:px-6">
          <Shimmer className="h-6 w-28" />
        </header>
        <ul className="list-none space-y-0 px-5 py-2 sm:px-6">
          {(['row-a', 'row-b', 'row-c', 'row-d', 'row-e'] as const).map((key) => (
            <li
              key={key}
              className="flex items-center justify-between gap-3 border-b border-border/50 py-3 last:border-0"
            >
              <Shimmer className="h-4 w-36" />
              <Shimmer className="h-4 w-20" />
            </li>
          ))}
        </ul>
        <footer className="border-t border-border/60 bg-primary/5 px-5 py-5 sm:px-6">
          <Shimmer className="mb-4 h-6 w-28" />
          <Shimmer className="mb-3 h-10 w-full rounded-md" />
          <Shimmer className="mb-3 h-10 w-full rounded-md" />
          <Shimmer className="h-10 w-full rounded-md" />
        </footer>
      </section>
    </aside>
  );
}

function PriceDetailListingsSliderSkeleton() {
  return (
    <section className="mt-12 rounded-3xl border border-border bg-card py-8 md:py-10" aria-hidden>
      <header className="mb-6 flex items-center justify-between gap-4 border-b border-border/60 px-5 pb-4 sm:px-6">
        <Shimmer className="h-7 w-48" />
        <Shimmer className="h-4 w-20" />
      </header>
      <ul className="flex list-none gap-3 overflow-hidden px-5 sm:px-6">
        {['a', 'b', 'c', 'd'].map((key) => (
          <li
            key={key}
            className="h-[292px] w-[200px] shrink-0 overflow-hidden rounded-lg border border-border/60 sm:h-[306px] sm:w-[232px]"
          >
            <Shimmer className="h-[114px] w-full rounded-none sm:h-[124px]" />
            <span className="block space-y-2 p-3">
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-3 w-4/5" />
              <Shimmer className="mt-4 h-3 w-1/2" />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PriceDetailPageSkeleton() {
  return (
    <main className="min-h-screen w-full bg-secondary/30 pb-20">
      <span className="mx-auto block max-w-[1200px] px-4 pt-6 sm:px-8 sm:pt-8">
        <PriceDetailBreadcrumbSkeleton />

        <span className="flex flex-col gap-8 lg:flex-row">
          <span className="flex min-w-0 flex-1 flex-col gap-8">
            <PriceDetailHeroSkeleton />
            <PriceDetailChartSkeleton />
          </span>
          <PriceDetailSidebarSkeleton />
        </span>

        <PriceDetailListingsSliderSkeleton />

        <section className="mt-12 sm:mt-16" aria-hidden>
          <Shimmer className="mb-5 h-8 w-64" />
          <ul className="grid list-none gap-4">
            {['f1', 'f2', 'f3'].map((key) => (
              <li key={key} className="rounded-xl border border-border p-5 sm:p-6">
                <Shimmer className="mb-2 h-5 w-3/4" />
                <Shimmer className="h-4 w-full" />
                <Shimmer className="mt-2 h-4 w-5/6" />
              </li>
            ))}
          </ul>
        </section>
      </span>
    </main>
  );
}
