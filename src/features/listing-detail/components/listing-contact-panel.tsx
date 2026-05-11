import { ROUTES } from '@/constants';
import { listingOwnerTelHref } from '@/features/listing-detail/lib/listing-owner-display';
import { Button } from '@/ui/button';
import { Key, Lock, Mail, MessageSquare, Phone } from 'lucide-react';
import Link from 'next/link';

function loginHrefWithReturn(redirectPath: string | undefined): string {
  if (redirectPath?.startsWith('/') && !redirectPath.startsWith('/auth')) {
    return `${ROUTES.LOGIN}?redirect=${encodeURIComponent(redirectPath)}`;
  }
  return ROUTES.LOGIN;
}

export type ListingContactPanelProps = {
  contactTitle: string;
  phone?: string | null;
  email?: string | null;
  isAuthenticated: boolean;
  /** وقتی کاربر لاگین است ولی سرور یا سیاست دسترسی تماس کامل نشان نمی‌دهد */
  lockedContactBlurbWhenAuth: string;
  loginRedirectPath?: string;
  onLoginClick?: () => void;
};

/**
 * بلوک تماس باز/قفل مانند جزئیات آگهی؛ برای مهمان «۰۹۱۴***۲۳۷۱» مشابه همان صفحه است.
 */
export function ListingContactPanel({
  contactTitle,
  phone,
  email,
  isAuthenticated,
  lockedContactBlurbWhenAuth,
  loginRedirectPath,
  onLoginClick,
}: ListingContactPanelProps) {
  const phoneTrimmed = typeof phone === 'string' ? phone.trim() : '';
  const unlocked = Boolean(phoneTrimmed);

  if (unlocked) {
    return (
      <div className="rounded-md border border-border bg-secondary/60 px-5 py-4 text-center">
        <h3 className="mb-4 text-base font-bold text-foreground max-sm:text-[15.5px]">
          {contactTitle}
        </h3>

        <Link
          href={listingOwnerTelHref(phoneTrimmed)}
          className="mb-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-base font-extrabold leading-none text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:text-[15.5px]"
          dir="ltr"
        >
          <Phone className="mr-2 size-5 shrink-0 text-primary-foreground/90" aria-hidden />
          <p className="-mb-1.5">{phoneTrimmed}</p>
        </Link>
        {email?.trim() ? (
          <p className="mb-5 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground max-sm:text-[13.5px]">
            <Mail className="size-4 shrink-0" aria-hidden />
            <Link
              href={`mailto:${email.trim()}`}
              className="rounded-sm text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              dir="ltr"
            >
              {email.trim()}
            </Link>
          </p>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          className="h-10 w-full gap-2 text-sm font-semibold max-sm:text-[13.5px]"
          disabled
        >
          <MessageSquare className="size-4 shrink-0" aria-hidden />
          ارسال پیام درون‌پلتفرمی (به‌زودی)
        </Button>
      </div>
    );
  }

  return (
    <div className="relative rounded-md border border-dashed border-primary/80 bg-primary/[0.04] px-5 py-6 text-center">
      <div
        className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary"
        aria-hidden
      >
        <Lock className="size-6" />
      </div>
      <h3 className="mb-2 text-base font-bold text-foreground max-sm:text-[15.5px]">
        {contactTitle}
      </h3>
      <p className="sr-only">شمارهٔ تماس برای بازدیدکنندهٔ بدون ورود مخفی است</p>
      <p
        className="fake-phone mb-5 select-none text-2xl font-extrabold tracking-[0.25em] text-foreground blur-sm max-sm:text-[31.5px]"
        aria-hidden
      >
        ۰۹۱۴***۲۳۷۱
      </p>
      {isAuthenticated ? (
        <p className="mb-5 text-[13px] leading-relaxed text-muted-foreground max-sm:text-[12.5px]">
          {lockedContactBlurbWhenAuth}
        </p>
      ) : null}
      {onLoginClick ? (
        <Button
          type="button"
          className="inline-flex h-10 w-full items-center justify-center gap-2 text-sm font-semibold max-sm:text-[13.5px]"
          onClick={onLoginClick}
        >
          <Key className="size-4 shrink-0" aria-hidden />
          ورود و مشاهده تماس
        </Button>
      ) : (
        <Button
          type="button"
          className="h-10 w-full text-sm font-semibold max-sm:text-[13.5px]"
          asChild
        >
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
        className="mt-3 h-10 w-full gap-2 border border-border text-sm font-semibold text-muted-foreground max-sm:text-[13.5px]"
        disabled
        leftIcon={<MessageSquare className="size-4" aria-hidden />}
      >
        ارسال پیام (نیازمند ورود)
      </Button>
    </div>
  );
}
