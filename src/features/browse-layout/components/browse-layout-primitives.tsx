import { cn } from '@/utils';
import type { HTMLAttributes, ReactNode } from 'react';

export function BrowsePageShell({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'min-h-full bg-gradient-to-b from-[hsl(var(--background))] via-[hsl(var(--background))] to-[hsl(var(--background))]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseContainer({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('w-full max-w-[1248px] mx-auto px-4 sm:px-6', className)} {...rest}>
      {children}
    </div>
  );
}

export function BrowseSurface({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[22px] border border-border/90 bg-card text-card-foreground shadow-[0_10px_30px_rgba(15,23,36,0.04)]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BrowseSectionTitle({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2 className={cn('text-sm font-bold text-foreground whitespace-nowrap', className)}>
      {children}
    </h2>
  );
}
