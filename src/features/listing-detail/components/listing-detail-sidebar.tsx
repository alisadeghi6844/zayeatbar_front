import {
  listingOwnerDisplayName,
  listingOwnerMemberSinceLine,
} from '@/features/listing-detail/lib/listing-owner-display';
import type { PublicListingOwner } from '@/types';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import {
  BadgeCheck,
  CalendarDays,
  Info,
  MessageSquare,
  Phone,
  ShieldAlert,
  Store,
} from 'lucide-react';
import Link from 'next/link';

import { ListingContactPanel } from '@/features/listing-detail/components/listing-contact-panel';

const SAFETY_TIPS = [
  'پیش از تایید اصالت و سلامت کالا توسط کارشناس، از واریز هرگونه وجه به عنوان بیعانه خودداری کنید.',
  'در زمان بازدید حضوری، مدارک مالکیت و فاکتور خرید اولیه را بررسی نمایید.',
] as const;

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
    <aside className="min-w-0 space-y-6 lg:sticky lg:top-[calc(6rem+20px)] lg:self-start">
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

        <ListingContactPanel
          contactTitle={contactTitle}
          phone={owner?.phone}
          email={owner?.email}
          isAuthenticated={isAuthenticated}
          lockedContactBlurbWhenAuth={lockedContactBlurb}
          loginRedirectPath={loginRedirectPath}
          onLoginClick={onLoginClick}
        />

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
