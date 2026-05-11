import { cn } from '@/utils';
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, RefObject } from 'react';

export function BrowseListingBody({
  className,
  filtersAsideClassName,
  filtersColumnClassName,
  filters,
  toolbar,
  children,
  resultsScrollRef,
}: {
  className?: string;
  /** کلاس اختیاری روی خود ستون فیلتر (`aside`) برای override ارتفاع/عرض در صفحات خاص */
  filtersColumnClassName?: string;
  /** کلاس اختیاری روی wrapper بیرونی ستون فیلتر (کنار `px-3 pb-2 pt-0`)؛ اسکرول پنل داخل `BrowseCatalogFiltersAside` است */
  filtersAsideClassName?: string;
  filters: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  /** ظرف اسکرول عمودی نتایج — برای IntersectionObserver اینفینیتی اسکرول */
  resultsScrollRef?: RefObject<HTMLDivElement>;
}) {
  return (
    <div
      className={cn(
        'flex min-h-[60vh] flex-1 flex-col gap-3 overflow-hidden overscroll-y-none pb-2 pt-1',
        /* موبایل: سقف برای ستون فیلتر تا صفحه اسکرول نخورد؛ بقیه برای نتایج */
        'lg:max-h-full lg:flex-row lg:items-stretch lg:gap-5 lg:overflow-hidden lg:pb-0 lg:pt-0',
        className
      )}
    >
      <aside
        className={cn(
          'flex min-h-[60vh] w-full min-w-0 shrink-0 flex-col overflow-hidden pb-2 pt-0',
          /* موبایل/تبلت: سقف ارتفاع برای جلوگیری از اسکرول بیش از حد پنل */
          'h-[min(260px,30dvh)] max-h-[min(260px,30dvh)] sm:h-[min(288px,33dvh)] sm:max-h-[min(288px,33dvh)]',
          'lg:self-stretch lg:h-full lg:max-h-none lg:w-[300px] lg:min-w-[300px] lg:max-w-[300px] lg:shrink-0 lg:pb-0 lg:pt-0',
          filtersColumnClassName
        )}
      >
        <div
          className={cn(
            'flex h-full min-h-[60vh] min-w-0 flex-col overflow-hidden px-3 pb-2 pt-0 lg:min-h-[60vh]',
            filtersAsideClassName
          )}
        >
          {filters}
        </div>
      </aside>
      <section className="flex min-h-[60vh] min-w-0 flex-1 flex-col overflow-hidden lg:min-h-[60vh]">
        {toolbar ? <div className="mb-3 shrink-0 lg:mb-4">{toolbar}</div> : null}
        <div
          ref={resultsScrollRef}
          className="listings-results-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
        >
          {children}
        </div>
      </section>
    </div>
  );
}

export function BrowseFiltersPanel({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[22px] border border-border/90 bg-card/95 shadow-[0_10px_30px_rgba(15,23,36,0.04)] backdrop-blur-sm',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseFiltersHead({
  className,
  title,
  trailing,
}: {
  className?: string;
  title: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-b border-border/90 px-[18px] pb-3.5 pt-[18px]',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2 text-[16px] font-extrabold text-foreground">
        {title}
      </div>
      {trailing}
    </div>
  );
}

export function BrowseFilterSection({
  className,
  title,
  titleAccessory,
  children,
}: {
  className?: string;
  title: ReactNode;
  titleAccessory?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={cn('border-b border-border/85 px-[18px] py-4 last:border-b-0', className)}>
      <div className="mb-2 flex items-center justify-between gap-2 text-[13px] font-extrabold text-foreground">
        <span className="min-w-0 truncate">{title}</span>
        {titleAccessory}
      </div>
      {children}
    </div>
  );
}

export function BrowseResultsToolbar({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-4', className)} {...rest}>
      {children}
    </div>
  );
}

export function BrowseSortPill({
  className,
  children,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex h-[38px] min-w-[108px] items-center justify-center rounded-xl border border-border/90 bg-card px-3.5 text-[13px] font-bold text-foreground shadow-[0_6px_18px_rgba(15,23,36,0.03)] transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function BrowseResultsGrid({
  className,
  children,
  columns, // اضافه شده
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  // تغییر در اینجا
  columns?: {
    lg?: number;
    md?: number;
    sm?: number;
  };
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[14px] lg:grid-cols-2 [@media(min-width:1300px)]:grid-cols-3 [@media(min-width:1300px)]:gap-[18px]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseLoadMoreState({
  className,
  children,
}: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'col-span-full flex flex-col items-center gap-3 px-2 py-8 text-center text-sm text-muted-foreground',
        className
      )}
    >
      {children}
    </div>
  );
}
