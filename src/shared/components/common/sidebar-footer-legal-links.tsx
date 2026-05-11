import { config } from '@/config';
import { ROUTES } from '@/constants';
import { cn } from '@/utils';
import Link from 'next/link';
import { EnamadTrustBadge } from './enamad-trust-badge';

export const sidebarFooterLegalLinkClass =
  'block min-w-0 rounded-md px-1 py-1.5 text-center text-[11px] font-medium leading-snug text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground sm:text-[12px]';

/** چهار لینک فوتر مشابه سایدبار فیلتر آگهی‌ها */
export function SidebarFooterLegalLinks({ className }: { className?: string }) {
  return (
    <nav className={cn('grid grid-cols-2 gap-x-1 gap-y-0.5', className)} aria-label="لینک‌های فوتر">
      <Link href={ROUTES.TERMS} className={sidebarFooterLegalLinkClass}>
        قوانین و مقررات
      </Link>
      <Link href={ROUTES.ABOUT} className={sidebarFooterLegalLinkClass}>
        درباره ما
      </Link>
      <Link href={ROUTES.ABOUT} className={sidebarFooterLegalLinkClass}>
        تماس با ما
      </Link>
      <Link href={ROUTES.FAQ} className={sidebarFooterLegalLinkClass}>
        سوالات متداول
      </Link>
    </nav>
  );
}

export function SidebarFooterCopyright({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'mt-2 border-t border-border/60 pt-2 text-center text-[10px] text-muted-foreground/90 sm:text-[11px]',
        className
      )}
    >
      © {config.app.name.fa}
    </p>
  );
}

export function SidebarFooterEnamad({ className }: { className?: string }) {
  return (
    <div className={cn('mt-1.5 flex justify-center', className)}>
      <EnamadTrustBadge
        className="rounded-lg bg-background/80 p-1 sm:p-1.5"
        imageClassName="h-[54px] sm:h-[60px]"
      />
    </div>
  );
}
