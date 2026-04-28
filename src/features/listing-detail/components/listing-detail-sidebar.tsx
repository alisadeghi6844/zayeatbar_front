import { ROUTES } from '@/constants';
import {
  listingOwnerDisplayName,
  listingOwnerEntityLabel,
  listingOwnerMemberSinceLine,
  listingOwnerTelHref,
} from '@/features/listing-detail/lib/listing-owner-display';
import type { PublicListingOwner } from '@/types';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import {
  BadgeCheck,
  CalendarDays,
  Info,
  Key,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  ShieldAlert,
  Store,
} from 'lucide-react';
import Link from 'next/link';

const SAFETY_TIPS = [
  'پیش از تایید اصالت و سلامت کالا توسط کارشناس، از واریز هرگونه وجه به عنوان بیعانه خودداری کنید.',
  'در زمان بازدید حضوری، مدارک مالکیت و فاکتور خرید اولیه را بررسی نمایید.',
] as const;

function loginHrefWithReturn(redirectPath: string | undefined): string {
  if (redirectPath?.startsWith('/') && !redirectPath.startsWith('/auth')) {
    return `${ROUTES.LOGIN}?redirect=${encodeURIComponent(redirectPath)}`;
  }
  return ROUTES.LOGIN;
}

export type ListingDetailSidebarProps = {
  owner?: PublicListingOwner | null;
  isBuyRequest?: boolean;
  isAuthenticated?: boolean;
  isLevel3Verified?: boolean;
  loginRedirectPath?: string;
  onLoginClick?: () => void;
};

export function ListingDetailSidebar({
  owner,
  isBuyRequest = false,
  isAuthenticated = false,
  isLevel3Verified = false,
  loginRedirectPath,
  onLoginClick,
}: ListingDetailSidebarProps) {
  const displayName = owner ? listingOwnerDisplayName(owner, isBuyRequest) : null;
  const partyFallback = isBuyRequest ? 'خریدار' : 'ثبت‌کننده آگهی';
  const contactTitle = isBuyRequest ? 'اطلاعات تماس خریدار' : 'اطلاعات تماس ثبت‌کننده';
  const lockedContactBlurb = isBuyRequest
    ? 'برای مشاهدهٔ شماره تماس و اطلاعات خریدار، وارد حساب کاربری شوید '
    : 'برای مشاهدهٔ شماره تماس و اطلاعات ثبت‌کننده، وارد حساب کاربری شوید ';

  return (
    <aside className="min-w-0 space-y-6">
      <Card className="space-y-6 border-border p-6 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
        <div className="sidebar-company flex items-center gap-4">
          <div
            className="company-avatar-large flex size-16 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-foreground"
            aria-hidden
          >
            <Store className="size-8 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-foreground">{displayName ?? partyFallback}</h2>
            {owner ? (
              <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <CalendarDays className="size-3.5 shrink-0" aria-hidden />
                {listingOwnerMemberSinceLine(owner)}
              </p>
            ) : null}
            {owner && isAuthenticated && isLevel3Verified ? (
              <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-emerald-600 dark:text-emerald-400">
                <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
                تایید شده
              </p>
            ) : null}
          </div>
        </div>

        {owner ? (
          <div className="rounded-md border border-border bg-secondary/60 px-5 py-4 text-center">
            <h3 className="mb-4 text-base font-bold text-foreground">{contactTitle}</h3>

            <Link
              href={listingOwnerTelHref(owner.phone)}
              className="mb-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-base font-extrabold leading-none text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              dir="ltr"
            >
              <Phone className="size-5 shrink-0 text-primary-foreground/90 mr-2" aria-hidden />
              <p className="-mb-1.5">{owner.phone.trim()}</p>
            </Link>
            {owner.email?.trim() ? (
              <p className="mb-5 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
                <Mail className="size-4 shrink-0" aria-hidden />
                <Link
                  href={`mailto:${owner.email.trim()}`}
                  className="text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-sm"
                  dir="ltr"
                >
                  {owner.email.trim()}
                </Link>
              </p>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              className="h-10 w-full gap-2 text-sm font-semibold"
              disabled
            >
              <MessageSquare className="size-4 shrink-0" aria-hidden />
              ارسال پیام درون‌پلتفرمی (به‌زودی)
            </Button>
          </div>
        ) : (
          <div className="locked-contact-box relative rounded-md border border-dashed border-primary/80 bg-primary/[0.04] px-5 py-6 text-center">
            <div
              className="lock-icon-wrapper mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary"
              aria-hidden
            >
              <Lock className="size-6" />
            </div>
            <h3 className="locked-text-title mb-2 text-base font-bold text-foreground">
              {contactTitle}
            </h3>
            <p className="sr-only">شماره تماس برای بازدیدکنندهٔ بدون ورود مخفی است</p>
            <p
              className="fake-phone mb-5 select-none text-2xl font-extrabold tracking-[0.25em] text-foreground blur-sm"
              aria-hidden
            >
              ۰۹۱۴***۲۳۷۱
            </p>
            {isAuthenticated ? (
              <p className="locked-text-desc mb-5 text-[13px] leading-relaxed text-muted-foreground">
                {lockedContactBlurb}
              </p>
            ) : null}
            {onLoginClick ? (
              <Button
                type="button"
                className="h-10 w-full text-sm font-semibold inline-flex items-center justify-center gap-2"
                onClick={onLoginClick}
              >
                <Key className="size-4 shrink-0" aria-hidden />
                ورود و مشاهده تماس
              </Button>
            ) : (
              <Button type="button" className="h-10 w-full text-sm font-semibold" asChild>
                <Link
                  href={loginHrefWithReturn(loginRedirectPath)}
                  prefetch={false}
                  className="inline-flex items-center justify-center gap-2"
                >
                  <Key className="size-4 shrink-0" aria-hidden />
                  ورود و مشاهده تماس
                </Link>
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              className="mt-3 h-10 w-full gap-2 border border-border text-sm font-semibold text-muted-foreground"
              disabled
              leftIcon={<MessageSquare className="size-4" aria-hidden />}
            >
              ارسال پیام (نیازمند ورود)
            </Button>
          </div>
        )}

        <div className="safety-tips rounded-md bg-secondary p-4">
          <h3 className="safety-title mb-3 flex items-center gap-2 text-[13px] font-bold text-foreground">
            <ShieldAlert className="size-4 shrink-0 text-amber-500" aria-hidden />
            راهنمای معامله امن
          </h3>
          <ul className="safety-list m-0 list-none space-y-2 p-0">
            {SAFETY_TIPS.map((tip) => (
              <li key={tip} className="flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="contact-support rounded-md border border-border bg-secondary p-4">
          <h3 className="contact-title mb-3 flex items-center gap-2 text-[13px] font-bold text-foreground">
            <Phone className="size-4 shrink-0 text-primary" aria-hidden />
            تماس با پشتیبانی
          </h3>
          <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
            در صورت بروز مشکل یا نیاز به راهنمایی با پشتیبانی در ارتباط باشید.
          </p>
          <Link
            href="tel:09935166911"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-base font-extrabold leading-none text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            dir="ltr"
          >
            <Phone className="size-5 shrink-0 text-primary-foreground/90" aria-hidden />
            <p className="-mb-1.5">۰۹۹۳۵۱۶۶۹۱۱</p>
          </Link>
        </div>
      </Card>
    </aside>
  );
}
