import { cn } from '@/utils';
import * as Switch from '@radix-ui/react-switch';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

export function BrowseMiniSearchTrigger({
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'mb-2.5 flex h-[34px] w-full items-center justify-between rounded-[10px] border border-border/85 bg-muted/70 px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function BrowseFilterStack({
  className,
  children,
}: { className?: string; children: ReactNode }) {
  return <div className={cn('flex flex-col gap-2.5', className)}>{children}</div>;
}

export function BrowseFilterRow({
  className,
  label,
  control,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: ReactNode;
  control: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        'flex min-h-5 w-full items-center justify-between gap-2.5 rounded-md px-2 py-1 text-left text-[13px] text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      {...rest}
    >
      <span className="min-w-0 truncate">{label}</span>
      <span className="shrink-0">{control}</span>
    </button>
  );
}

export function BrowseFakeCheckbox({
  checked,
  size = 'default',
}: {
  checked?: boolean;
  size?: 'default' | 'sm';
}) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-[5px] border border-border/90 bg-card',
        size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4',
        checked && 'border-primary bg-primary/15'
      )}
      aria-hidden
    >
      {checked ? (
        <span
          className={cn('rounded-[2px] bg-primary', size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2')}
        />
      ) : null}
    </span>
  );
}

export function BrowseFakeRadio({ checked }: { checked?: boolean }) {
  return (
    <span
      className={cn(
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border/90 bg-card',
        checked && 'border-primary'
      )}
      aria-hidden
    >
      {checked ? <span className="h-2 w-2 rounded-full bg-primary" /> : null}
    </span>
  );
}

export function BrowseTreeRow({
  className,
  active,
  children,
  endIcon,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  endIcon?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        'flex min-h-5 w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-[13px] transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'font-extrabold text-primary' : 'text-foreground',
        className
      )}
      {...rest}
    >
      <span className="min-w-0 truncate">{children}</span>
      {endIcon ? (
        <span className="shrink-0 text-muted-foreground">{endIcon}</span>
      ) : (
        <span className="w-3.5" />
      )}
    </button>
  );
}

export function BrowseTreeBranch({
  className,
  children,
}: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('mr-2.5 flex flex-col gap-2.5 border-r border-border/75 pr-2.5', className)}>
      {children}
    </div>
  );
}

const rangeInputClass =
  'flex h-[34px] w-full rounded-[10px] border border-border/85 bg-muted/70 px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring';

export function BrowseRangeRow({
  className,
  startInputProps,
  endInputProps,
  variant = 'inline',
}: {
  className?: string;
  startInputProps: InputHTMLAttributes<HTMLInputElement>;
  endInputProps: InputHTMLAttributes<HTMLInputElement>;
  /** `inline`: دو فیلد کنار هم. `stack`: حداقل بالا، حداکثر پایین (فیلتر سایدبار) */
  variant?: 'inline' | 'stack';
}) {
  if (variant === 'stack') {
    return (
      <div className={cn('mt-2.5 flex flex-col gap-2', className)}>
        <div className="space-y-1">
          <span className="block text-[12px] font-semibold text-muted-foreground">
            حداقل قیمت (تومان)
          </span>
          <input {...startInputProps} className={cn(rangeInputClass, startInputProps.className)} />
        </div>
        <div className="space-y-1">
          <span className="block text-[12px] font-semibold text-muted-foreground">
            حداکثر قیمت (تومان)
          </span>
          <input {...endInputProps} className={cn(rangeInputClass, endInputProps.className)} />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('mt-2.5 grid grid-cols-[1fr_18px_1fr] items-center gap-1.5', className)}>
      <input {...startInputProps} className={cn(rangeInputClass, startInputProps.className)} />
      <span className="text-center text-[12px] text-muted-foreground">تا</span>
      <input {...endInputProps} className={cn(rangeInputClass, endInputProps.className)} />
    </div>
  );
}

export function BrowseToggleRow({
  className,
  label,
  checked,
  onCheckedChange,
  id,
}: {
  className?: string;
  label: ReactNode;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  id?: string;
}) {
  return (
    <div
      className={cn(
        'flex min-h-5 items-center justify-between gap-2.5 text-[13px] text-foreground',
        className
      )}
    >
      <span className="min-w-0 truncate">{label}</span>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={cn(
          'relative h-5 w-[34px] shrink-0 cursor-pointer rounded-full border-0 bg-muted outline-none transition-colors data-[state=checked]:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
        )}
      >
        <Switch.Thumb
          className={cn(
            'pointer-events-none block h-4 w-4 translate-x-0.5 rounded-full bg-white shadow transition-transform will-change-transform data-[state=checked]:translate-x-[14px]'
          )}
        />
      </Switch.Root>
    </div>
  );
}

export const BrowseTreeIcons = {
  expand: <ChevronDown className="h-3.5 w-3.5" aria-hidden />,
  collapsed: <ChevronLeft className="h-3.5 w-3.5" aria-hidden />,
} as const;
