'use client';

import { Button } from '@/ui/button';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/ui/modal';
import { cn } from '@/utils';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { mobileScreenHeaderBarClassName } from './mobile-screen-header';

/** ارتفاع مودال دسته روی موبایل (۸۰px کمتر از سقف قبلی). */
const categoryModalMobileHeightClass =
  'max-md:h-[calc(min(98dvh,100dvh)-80px)] max-md:max-h-[calc(min(98dvh,100dvh)-80px)]';

/** همان استایل مودال انتخاب دسته در `ListingsMobileFiltersPage` (پنل از پایین، ارتفاع dvh). */
export function CatalogCategoryFilterModal({
  open,
  onOpenChange,
  title = 'انتخاب دسته‌بندی',
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: ReactNode;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        className={cn(
          'flex min-h-0 max-h-[98vh] flex-col overflow-hidden p-0',
          categoryModalMobileHeightClass,
          'max-md:overflow-hidden'
        )}
        showCloseButton
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
        }}
      >
        <ModalHeader className="shrink-0 border-b border-border px-4 py-3 max-md:px-3 max-md:py-2">
          <ModalTitle className="text-base max-md:text-[15px]">{title}</ModalTitle>
        </ModalHeader>
        <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden max-md:min-h-0">
          <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden p-4 max-md:flex-1 max-md:p-3 max-md:pt-2">
            {children}
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}

/** قاب تمام‌صفحهٔ فیلتر موبایل (هدر + اسکرول + نوار پایین اختیاری) مثل لیست آگهی‌ها. */
export function MobileCatalogFiltersFullPage({
  open,
  title = 'فیلترها',
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-background lg:hidden">
      <div
        className={cn(
          'fixed inset-x-0 top-0 z-[61] justify-between bg-background/95 backdrop-blur',
          mobileScreenHeaderBarClassName
        )}
      >
        <h2 className="text-base font-extrabold text-foreground">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن فیلترها"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div
        className={cn(
          'h-full overflow-y-auto px-3 pt-[calc(3.5rem+1rem)] sm:px-4 max-md:px-2.5',
          footer ? 'pb-24 max-md:pb-22' : 'pb-10'
        )}
      >
        {children}
      </div>

      {footer ? (
        <div className="fixed inset-x-0 bottom-0 z-[61] bg-background p-3 pb-[calc(env(safe-area-inset-bottom)+12px)] sm:px-4 max-md:px-2.5 max-md:py-2.5">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/** دکمهٔ پایین «اعمال تغییرات» با همان کلاس لیست آگهی‌ها. */
export function MobileCatalogFiltersApplyFooterButton({
  onClick,
  label = 'اعمال تغییرات',
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <Button
      type="button"
      className="h-11 w-full text-sm font-bold max-md:h-10 max-md:text-[13px]"
      onClick={onClick}
    >
      {label}
    </Button>
  );
}
