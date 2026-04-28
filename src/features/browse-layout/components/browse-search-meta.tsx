import { cn } from '@/utils';
import type { HTMLAttributes, ReactNode } from 'react';

export type BrowseSearchStripPartsProps = {
  action: ReactNode;
  field: ReactNode;
  icon: ReactNode;
  /** کلاس اضافه برای پدینگ/گوشهٔ نوار جستجو */
  stripClassName?: string;
  /** نوار کوتاه‌تر و ساده‌تر (کاتالوگ آگهی‌ها) */
  compact?: boolean;
};

export function BrowseSearchStrip({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <BrowseSearchStripSurface className={cn('p-2.5', className)} {...rest}>
      {children}
    </BrowseSearchStripSurface>
  );
}

/**
 * چیدمان: دکمهٔ جستجو سمت چپِ اینپوت (در RTL کنارِ اینپوت سمت «پایان» خط)، آیکن جستجو سمت راست.
 * دسکتاپ: گرید سه‌ستونه [آیکن | فیلد | دکمه] تا در RTL دکمه درست چپِ فیلد بیاید.
 */
export function BrowseSearchStripParts({
  action,
  field,
  icon,
  stripClassName,
  compact = false,
}: BrowseSearchStripPartsProps) {
  return (
    <BrowseSearchStrip
      className={cn(compact && 'rounded-xl border-border/80 p-1.5 shadow-sm', stripClassName)}
    >
      <div dir="rtl">
        <div className={cn('flex flex-col min-[520px]:hidden', compact ? 'gap-1.5' : 'gap-2')}>
          <div
            className={cn(
              'flex flex-row items-stretch',
              compact ? 'min-h-10 gap-2' : 'min-h-[50px] gap-2.5'
            )}
          >
            <div className="min-w-0 flex-1">{field}</div>
            <div
              className={cn(
                'shrink-0',
                compact ? 'w-[min(112px,36%)] min-w-[88px]' : 'w-[min(156px,38%)] min-w-[104px]'
              )}
            >
              {action}
            </div>
          </div>
          <div className="flex justify-center">{icon}</div>
        </div>
        <div
          className={cn(
            'hidden min-[520px]:grid min-[520px]:items-stretch',
            compact
              ? 'min-[520px]:grid-cols-[auto_minmax(0,1fr)_minmax(0,112px)] min-[520px]:gap-2'
              : 'min-[520px]:grid-cols-[auto_minmax(0,1fr)_minmax(0,156px)] min-[520px]:gap-3'
          )}
        >
          <div className="flex items-center justify-center">{icon}</div>
          <div className="min-w-0">{field}</div>
          <div className="min-w-0">{action}</div>
        </div>
      </div>
    </BrowseSearchStrip>
  );
}

function BrowseSearchStripSurface({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[24px] border border-border/90 bg-card text-card-foreground shadow-[0_10px_30px_rgba(15,23,36,0.04)]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseSearchAction({
  className,
  children,
  compact = false,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { compact?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center bg-primary font-bold text-primary-foreground',
        compact
          ? 'h-10 min-h-10 rounded-lg px-3 text-sm shadow-sm'
          : 'h-[50px] min-h-[50px] rounded-2xl px-4 text-base shadow-[0_12px_28px_hsl(var(--primary)/0.18)]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseSearchField({
  className,
  placeholder,
  query,
  children,
  compact = false,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  placeholder?: string;
  query?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 items-center justify-between bg-muted/70 font-medium text-muted-foreground',
        compact
          ? 'h-10 min-h-10 gap-2 rounded-lg px-3 text-[13px]'
          : 'h-[50px] min-h-[50px] gap-4 rounded-2xl px-[18px] text-[15px]',
        className
      )}
      {...rest}
    >
      {children ?? (
        <>
          {placeholder ? (
            <span className="min-w-0 flex-1 truncate font-medium text-muted-foreground">
              {placeholder}
            </span>
          ) : null}
          {query ? (
            <span className="min-w-0 max-w-[55%] truncate font-extrabold text-foreground">
              {query}
            </span>
          ) : null}
        </>
      )}
    </div>
  );
}

export function BrowseSearchIconSlot({
  className,
  children,
  compact = false,
}: {
  className?: string;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center text-muted-foreground mx-auto min-[520px]:mx-0',
        compact ? 'h-9 w-9' : 'h-[42px] w-[42px]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function BrowseTopArea({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <section className={cn('pt-[18px] pb-2.5', className)} {...rest}>
      {children}
    </section>
  );
}

export function BrowseMetaRow({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-4 px-0.5 pt-3.5 pb-0 text-[13px]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseResultsInfo({
  className,
  children,
}: { className?: string; children: ReactNode }) {
  return <p className={cn('text-muted-foreground whitespace-nowrap', className)}>{children}</p>;
}
