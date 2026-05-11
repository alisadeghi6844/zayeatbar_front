'use client';

import { Button } from '@/ui/button';
import { cn } from '@/utils';
import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

/** نوار بالای موبایل یکسان برای آگهی، پروفایل، داشبورد و … */
export const mobileScreenHeaderBarClassName =
  'flex h-14 w-full shrink-0 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur';

export type MobileScreenBackButtonProps = {
  onBack?: () => void;
  'aria-label'?: string;
  className?: string;
};

export function MobileScreenBackButton({
  onBack,
  'aria-label': ariaLabel = 'بازگشت به صفحه قبل',
  className,
}: MobileScreenBackButtonProps) {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      className={cn('shrink-0', className)}
      aria-label={ariaLabel}
      onClick={() => (onBack ? onBack() : router.back())}
    >
      <ArrowRight className="size-4" aria-hidden />
    </Button>
  );
}

export type MobileScreenHeaderProps = {
  /**
   * `fixed` / `sticky`: نوار تمام‌عرض با z-index.
   * `static`: فقط چیدمان ردیف (داخل هدر والد مثل PublicHeader).
   */
  position?: 'fixed' | 'sticky' | 'static';
  /** کلاس z-index، مثلاً z-50 یا z-[61] — فقط برای fixed / sticky */
  zIndexClass?: string;
  /**
   * سمت «شروع» نوار (در RTL معمولاً همان طرف دکمهٔ بازگشت).
   * پیش‌فرض: {@link MobileScreenBackButton}. با `null` خالی بماند.
   */
  left?: ReactNode | null;
  right?: ReactNode;
  className?: string;
};

export function MobileScreenHeader({
  position = 'fixed',
  zIndexClass = 'z-50',
  left,
  right,
  className,
}: MobileScreenHeaderProps) {
  const showLeft = left !== null;
  const positionClasses =
    position === 'fixed'
      ? cn('fixed inset-x-0 top-0', zIndexClass)
      : position === 'sticky'
        ? cn('sticky inset-x-0 top-0', zIndexClass)
        : null;

  return (
    <div
      className={cn(
        positionClasses,
        mobileScreenHeaderBarClassName,
        showLeft ? 'justify-between' : 'justify-end',
        className
      )}
    >
      {showLeft ? (left ?? <MobileScreenBackButton />) : null}
      {right}
    </div>
  );
}
