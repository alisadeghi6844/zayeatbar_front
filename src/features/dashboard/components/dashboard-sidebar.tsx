'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import {
  SidebarFooterCopyright,
  SidebarFooterLegalLinks,
} from '@/shared/components/common/sidebar-footer-legal-links';
import type { ListingType, User } from '@/types';
import { cn } from '@/utils';
import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  type DashboardSidebarItem,
  type DashboardSidebarSection,
  dashboardSidebarSections,
} from './dashboard-sidebar-links';

function listingsHref(type: ListingType) {
  return `${ROUTES.DASHBOARD_LISTINGS}/${type === 'SELL' ? 'sell' : 'buy'}`;
}

function buildAvatarUrl(avatarPath?: string | null) {
  if (!avatarPath) return null;
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) return avatarPath;
  const baseUrl = config.api.baseUrl.replace(/\/api\/?$/, '');
  return `${baseUrl}${avatarPath.startsWith('/') ? avatarPath : `/${avatarPath}`}`;
}

export const DashboardSidebar = () => {
  const pathname = usePathname();
  const { data } = useMe();
  const { mutate: logout } = useLogout();
  const profile = data as Partial<User> | undefined;

  const firstName = profile?.firstName?.trim() || '';
  const lastName = profile?.lastName?.trim() || '';
  const composedName = [firstName, lastName]
    .filter((part) => part && part !== 'کاربر')
    .join(' ')
    .trim();
  const fallbackName = profile?.name?.trim() || '';
  const fullName = composedName || (fallbackName !== 'کاربر کاربر' ? fallbackName : '') || 'کاربر';
  const phoneNumber = profile?.phone?.trim() || 'شماره تماس ثبت نشده';
  const avatarUrl = buildAvatarUrl(profile?.avatar ?? profile?.avatarPath);

  const linkClassName = (active: boolean) =>
    cn(
      'flex min-h-[38px] items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] font-bold transition',
      active
        ? 'bg-gradient-to-b from-accent/30 to-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(249,115,22,0.24)]'
        : 'text-foreground hover:bg-secondary/70'
    );

  const sectionTitleClassName = 'px-1 pb-0.5 pt-0.5 text-xs font-extrabold text-muted-foreground';
  const listingsHrefCtx = { listingsHref };

  return (
    <aside className="w-full min-h-0 lg:w-[286px] lg:shrink-0 lg:self-start">
      <div
        className={cn(
          'flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]',
          /* زیر هدر نرود: top = ارتفاع واقعی هدر (--public-header-height از PublicHeader) */
          'lg:sticky lg:z-40 lg:top-[var(--public-header-height,76px)]',
          'lg:max-h-[calc(100dvh-var(--public-header-height,76px)-5.5rem)]'
        )}
      >
        <div className="shrink-0 border-b border-border/80 bg-card/90 px-3 py-2.5 sm:px-3.5 sm:py-3">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-base font-bold text-primary">
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName} className="h-full w-full object-cover" />
              ) : (
                fullName.charAt(0)
              )}
            </div>
            <div className="min-w-0 flex-1 leading-snug">
              <p className="truncate text-[15px] font-bold text-foreground">{fullName}</p>
              <p className="mt-1 inline-flex text-xs font-semibold text-primary" dir="ltr">
                {phoneNumber}
              </p>
            </div>
          </div>
        </div>

        <nav
          className={cn(
            'min-h-0 flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden overscroll-y-contain px-3 py-2.5',
            'touch-pan-y [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]',
            '[scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent]'
          )}
          aria-label="منوی داشبورد"
        >
          {dashboardSidebarSections.map((section: DashboardSidebarSection) => (
            <div key={section.id} className={section.wrapperClassName}>
              {section.title ? <p className={sectionTitleClassName}>{section.title}</p> : null}

              {section.itemsWrapperClassName ? (
                <div className={section.itemsWrapperClassName}>
                  {section.items.map((item: DashboardSidebarItem) => {
                    const href = item.href(listingsHrefCtx);
                    const active = item.isActive(pathname, listingsHrefCtx);
                    const Icon = item.icon;
                    return (
                      <Link key={item.id} href={href} className={linkClassName(active)}>
                        {Icon ? <Icon className={item.iconClassName} /> : null}
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              ) : (
                section.items.map((item: DashboardSidebarItem) => {
                  const href = item.href(listingsHrefCtx);
                  const active = item.isActive(pathname, listingsHrefCtx);
                  const Icon = item.icon;
                  return (
                    <Link key={item.id} href={href} className={linkClassName(active)}>
                      {Icon ? <Icon className={item.iconClassName} /> : null}
                      {item.label}
                    </Link>
                  );
                })
              )}
            </div>
          ))}

          <div className="mt-2 space-y-1.5 border-t border-border/80 pt-2">
            <button
              type="button"
              className="flex w-full min-h-[38px] items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] font-bold text-destructive transition hover:bg-destructive/10"
              onClick={() => logout()}
            >
              <LogOut className="size-4 shrink-0" aria-hidden />
              خروج
            </button>
            <SidebarFooterLegalLinks className="gap-x-0.5 gap-y-0 [&_a]:px-0.5 [&_a]:py-1 [&_a]:text-[10px] sm:[&_a]:text-[11px]" />
            <SidebarFooterCopyright className="mt-1.5 border-t border-border/50 pt-1.5 text-[9px] sm:text-[10px]" />
          </div>
        </nav>
      </div>
    </aside>
  );
};

/* ('use client');

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { cn } from '@/utils';
import type { ListingType } from '@/types';
import { LayoutList, LogOut, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

function listingsHref(type: ListingType) {
  return `${ROUTES.DASHBOARD_LISTINGS}/${type === 'SELL' ? 'sell' : 'buy'}`;
}

export const DashboardSidebar = () => {
  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();

  const fullName = useMemo(() => {
    return (
      `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر'
    );
  }, [profile?.firstName, profile?.lastName, profile?.name]);

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">کاربر فعال</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-3 p-4">
          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">آگهی‌ها</p>
            <div className="space-y-2">
              <Link
                href={listingsHref('SELL')}
                className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70"
              >
                <LayoutList className="size-[18px] shrink-0" />
                آگهی‌های فروش من
              </Link>
              <Link
                href={listingsHref('BUY')}
                className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70"
              >
                <ShoppingBag className="size-[18px] shrink-0" />
                آگهی‌های خرید من
              </Link>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">سکشن‌ها</p>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              خریداران
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              فروشندگان
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              قیمت های به روز
            </Link>
          </div>

          <div className="space-y-1.5">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">حساب کاربری</p>
            <Link
              href="#"
              className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70"
            >
              اطلاعات حساب
            </Link>
            <button
              type="button"
              className="flex w-full min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10"
              onClick={() => logout()}
            >
              <LogOut className="size-[18px] shrink-0" />
              خروج
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

('use client');

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { cn } from '@/utils';
import type { ListingType } from '@/types';
import { LayoutList, LogOut, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

function listingsHref(type: ListingType) {
  return `${ROUTES.DASHBOARD_LISTINGS}/${type === 'SELL' ? 'sell' : 'buy'}`;
}

export const DashboardSidebar = () => {
  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();

  const fullName =
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر';

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">کاربر فعال</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-4 p-4">
          <div className="space-y-3">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">آگهی‌ها</p>

            <div className="space-y-2">
              <Link
                href={listingsHref('SELL')}
                className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70"
              >
                <LayoutList className="size-[18px] shrink-0" />
                آگهی‌های فروش من
              </Link>
              <Link
                href={listingsHref('BUY')}
                className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70"
              >
                <ShoppingBag className="size-[18px] shrink-0" />
                آگهی‌های خرید من
              </Link>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">سکشن‌ها</p>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              خریداران
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              فروشندگان
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              قیمت های به روز
            </Link>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">حساب کاربری</p>
            <Link
              href="#"
              className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70"
            >
              اطلاعات حساب
            </Link>
            <button
              type="button"
              className="flex w-full min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10"
              onClick={() => logout()}
            >
              <LogOut className="size-[18px] shrink-0" />
              خروج
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

('use client');

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { useMyListings } from '@/hooks/queries';
import type { ListingStatus, ListingType } from '@/types';
import { cn } from '@/utils';
import { CheckCircle2, Clock3, LayoutList, LogOut, ShoppingBag, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

function parseActiveType(typeParam: string | null): ListingType {
  return typeParam === 'BUY' ? 'BUY' : 'SELL';
}

function parseActiveStatus(statusParam: string | null): ListingStatus {
  if (statusParam === 'REJECTED') return 'REJECTED';
  if (statusParam === 'PUBLISHED') return 'PUBLISHED';
  return 'PENDING_REVIEW';
}

export const DashboardSidebar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = parseActiveType(searchParams.get('type'));
  const status = parseActiveStatus(searchParams.get('status'));

  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();
  const { data: listings = [] } = useMyListings();

  const fullName =
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر';

  const counts = useMemo(() => {
    const getCount = (t: ListingType, s: ListingStatus) =>
      listings.filter((l) => l.type === t && l.status === s).length;

    return {
      pending: getCount(type, 'PENDING_REVIEW'),
      rejected: getCount(type, 'REJECTED'),
      published: getCount(type, 'PUBLISHED'),
    };
  }, [listings, type]);

  const navigate = (next: { nextType?: ListingType; nextStatus?: ListingStatus }) => {
    const nextType = next.nextType ?? type;
    const nextStatus = next.nextStatus ?? status;
    router.push(`${ROUTES.DASHBOARD_LISTINGS}?type=${nextType}&status=${nextStatus}`);
  };

  const tabClass = (active: boolean) =>
    cn(
      'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
      active
        ? 'bg-gradient-to-b from-accent/25 to-primary/8 text-primary ring-1 ring-accent/25'
        : 'text-foreground hover:bg-secondary/60'
    );

  const statusBtnClass = (active: boolean) =>
    cn(
      'flex min-h-[34px] items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition',
      active ? 'bg-secondary/90 text-foreground' : 'text-muted-foreground hover:bg-secondary/60'
    );

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">کاربر فعال</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                <UserRound className="size-3.5" />
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-4 p-4">
          <div className="space-y-3">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">آگهی‌ها</p>

            <div className="flex gap-2">
              <button
                type="button"
                className={tabClass(type === 'SELL')}
                onClick={() => navigate({ nextType: 'SELL' })}
              >
                <LayoutList className="size-[18px] shrink-0" />
                آگهی‌های فروش من
              </button>
              <button
                type="button"
                className={tabClass(type === 'BUY')}
                onClick={() => navigate({ nextType: 'BUY' })}
              >
                <ShoppingBag className="size-[18px] shrink-0" />
                آگهی‌های خرید من
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={statusBtnClass(status === 'REJECTED')}
                onClick={() => navigate({ nextStatus: 'REJECTED' })}
              >
                <X className="size-3" />
                رد شده
              </button>

              <button
                type="button"
                className={statusBtnClass(status === 'PUBLISHED')}
                onClick={() => navigate({ nextStatus: 'PUBLISHED' })}
              >
                <CheckCircle2 className="size-3" />
                تایید شده
              </button>

              <button
                type="button"
                className={statusBtnClass(status === 'PENDING_REVIEW')}
                onClick={() => navigate({ nextStatus: 'PENDING_REVIEW' })}
              >
                <Clock3 className="size-3" />
                در انتظار تایید
                {counts.pending > 0 ? (
                  <span className="mr-auto inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-[10px] font-extrabold text-primary-foreground">
                    {counts.pending}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">سکشن‌ها</p>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              خریداران
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              فروشندگان
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              قیمت های به روز
            </Link>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">حساب کاربری</p>
            <Link href="#" className={tabClass(false)}>
              <UserRound className="size-[18px] shrink-0" />
              اطلاعات حساب
            </Link>
            <button
              type="button"
              className={cn(tabClass(false), 'w-full text-destructive hover:bg-destructive/10')}
              onClick={() => logout()}
            >
              <LogOut className="size-[18px] shrink-0" />
              خروج
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

/* 'use client';

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { useMyListings } from '@/hooks/queries';
import type { ListingStatus, ListingType } from '@/types';
import { cn } from '@/utils';
import { CheckCircle2, Clock3, LayoutList, LogOut, ShoppingBag, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

function parseActiveType(typeParam: string | null): ListingType {
  return typeParam === 'BUY' ? 'BUY' : 'SELL';
}

function parseActiveStatus(statusParam: string | null): ListingStatus {
  if (statusParam === 'REJECTED') return 'REJECTED';
  if (statusParam === 'PUBLISHED') return 'PUBLISHED';
  return 'PENDING_REVIEW';
}

export const DashboardSidebar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = parseActiveType(searchParams.get('type'));
  const status = parseActiveStatus(searchParams.get('status'));

  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();
  const { data: listings = [] } = useMyListings();

  const fullName =
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر';

  const counts = useMemo(() => {
    const getCount = (t: ListingType, s: ListingStatus) =>
      listings.filter((l) => l.type === t && l.status === s).length;

    return {
      pending: getCount(type, 'PENDING_REVIEW'),
      rejected: getCount(type, 'REJECTED'),
      published: getCount(type, 'PUBLISHED'),
    };
  }, [listings, type]);

  const navigate = (next: { nextType?: ListingType; nextStatus?: ListingStatus }) => {
    const nextType = next.nextType ?? type;
    const nextStatus = next.nextStatus ?? status;
    router.push(`${ROUTES.DASHBOARD_LISTINGS}?type=${nextType}&status=${nextStatus}`);
  };

  const tabClass = (active: boolean) =>
    cn(
      'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
      active
        ? 'bg-gradient-to-b from-accent/30 to-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(249,115,22,0.24)]'
        : 'text-foreground hover:bg-secondary/70'
    );

  const statusBtnClass = (active: boolean) =>
    cn(
      'flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold transition',
      active ? 'bg-secondary/90 text-foreground' : 'text-muted-foreground hover:bg-secondary/60'
    );

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">کاربر فعال</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                <UserRound className="size-3.5" />
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-4 p-4">
          <div className="space-y-3">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">آگهی‌ها</p>

            <div className="flex gap-2">
              <button
                type="button"
                className={tabClass(type === 'SELL')}
                onClick={() => navigate({ nextType: 'SELL' })}
              >
                <LayoutList className="size-[18px] shrink-0" />
                آگهی‌های فروش من
              </button>
              <button
                type="button"
                className={tabClass(type === 'BUY')}
                onClick={() => navigate({ nextType: 'BUY' })}
              >
                <ShoppingBag className="size-[18px] shrink-0" />
                آگهی‌های خرید من
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={statusBtnClass(status === 'REJECTED')}
                onClick={() => navigate({ nextStatus: 'REJECTED' })}
              >
                <X className="size-3.5" />
                رد شده
              </button>

              <button
                type="button"
                className={statusBtnClass(status === 'PUBLISHED')}
                onClick={() => navigate({ nextStatus: 'PUBLISHED' })}
              >
                <CheckCircle2 className="size-3.5" />
                تایید شده
              </button>

              <button
                type="button"
                className={statusBtnClass(status === 'PENDING_REVIEW')}
                onClick={() => navigate({ nextStatus: 'PENDING_REVIEW' })}
              >
                <Clock3 className="size-3.5" />
                در انتظار تایید
                {counts.pending > 0 ? (
                  <span className="mr-auto inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-[10px] font-extrabold text-primary-foreground">
                    {counts.pending}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">سکشن‌ها</p>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              خریداران
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              فروشندگان
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              قیمت های به روز
            </Link>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">حساب کاربری</p>
            <Link href="#" className={tabClass(false)}>
              <UserRound className="size-[18px] shrink-0" />
              اطلاعات حساب
            </Link>
            <button
              type="button"
              className={cn(tabClass(false), 'w-full text-destructive hover:bg-destructive/10')}
              onClick={() => logout()}
            >
              <LogOut className="size-[18px] shrink-0" />
              خروج
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

('use client');

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { useMyListings } from '@/hooks/queries';
import type { ListingStatus, ListingType } from '@/types';
import { cn } from '@/utils';
import { CheckCircle2, Clock3, LayoutList, LogOut, ShoppingBag, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

function parseActiveType(typeParam: string | null): ListingType {
  return typeParam === 'BUY' ? 'BUY' : 'SELL';
}

function parseActiveStatus(statusParam: string | null): ListingStatus {
  if (statusParam === 'REJECTED') return 'REJECTED';
  if (statusParam === 'PUBLISHED') return 'PUBLISHED';
  return 'PENDING_REVIEW';
}

export const DashboardSidebar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = parseActiveType(searchParams.get('type'));
  const status = parseActiveStatus(searchParams.get('status'));

  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();
  const { data: listings = [] } = useMyListings();

  const fullName =
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر';

  const counts = useMemo(() => {
    const getCount = (t: ListingType, s: ListingStatus) =>
      listings.filter((l) => l.type === t && l.status === s).length;

    return {
      pending: getCount(type, 'PENDING_REVIEW'),
      rejected: getCount(type, 'REJECTED'),
      published: getCount(type, 'PUBLISHED'),
    };
  }, [listings, type]);

  const navigate = (next: { nextType?: ListingType; nextStatus?: ListingStatus }) => {
    const nextType = next.nextType ?? type;
    const nextStatus = next.nextStatus ?? status;
    router.push(`${ROUTES.DASHBOARD_LISTINGS}?type=${nextType}&status=${nextStatus}`);
  };

  const tabClass = (active: boolean) =>
    cn(
      'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
      active
        ? 'bg-gradient-to-b from-accent/30 to-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(249,115,22,0.24)]'
        : 'text-foreground hover:bg-secondary/70'
    );

  const statusBtnClass = (active: boolean) =>
    cn(
      'flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold transition',
      active ? 'bg-secondary/90 text-foreground' : 'text-muted-foreground hover:bg-secondary/60'
    );

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">کاربر فعال</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                <UserRound className="size-3.5" />
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-4 p-4">
          <div className="space-y-3">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">آگهی‌ها</p>

            <div className="flex gap-2">
              <button
                type="button"
                className={tabClass(type === 'SELL')}
                onClick={() => navigate({ nextType: 'SELL' })}
              >
                <LayoutList className="size-[18px] shrink-0" />
                آگهی‌های فروش من
              </button>
              <button
                type="button"
                className={tabClass(type === 'BUY')}
                onClick={() => navigate({ nextType: 'BUY' })}
              >
                <ShoppingBag className="size-[18px] shrink-0" />
                آگهی‌های خرید من
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={statusBtnClass(status === 'REJECTED')}
                onClick={() => navigate({ nextStatus: 'REJECTED' })}
              >
                <X className="size-3.5" />
                رد شده
              </button>
              <button
                type="button"
                className={statusBtnClass(status === 'PUBLISHED')}
                onClick={() => navigate({ nextStatus: 'PUBLISHED' })}
              >
                <CheckCircle2 className="size-3.5" />
                تایید شده
              </button>
              <button
                type="button"
                className={statusBtnClass(status === 'PENDING_REVIEW')}
                onClick={() => navigate({ nextStatus: 'PENDING_REVIEW' })}
              >
                <Clock3 className="size-3.5" />
                در انتظار تایید
                {counts.pending > 0 ? (
                  <span className="mr-auto inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-[10px] font-extrabold text-primary-foreground">
                    {counts.pending}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">سکشن‌ها</p>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              خریداران
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              فروشندگان
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              قیمت های به روز
            </Link>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">حساب کاربری</p>
            <Link href="#" className={cn(tabClass(false))}>
              <UserRound className="size-[18px] shrink-0" />
              اطلاعات حساب
            </Link>
            <button
              type="button"
              className={cn(tabClass(false), 'w-full text-destructive hover:bg-destructive/10')}
              onClick={() => logout()}
            >
              <LogOut className="size-[18px] shrink-0" />
              خروج
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

/* ('use client');

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { useMyListings } from '@/hooks/queries';
import { cn } from '@/utils';
import type { ListingStatus, ListingType } from '@/types';
import { CheckCircle2, Clock3, LayoutList, LogOut, ShoppingBag, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

function parseActiveType(typeParam: string | null): ListingType {
  return typeParam === 'BUY' ? 'BUY' : 'SELL';
}

function parseActiveStatus(statusParam: string | null): ListingStatus {
  if (statusParam === 'REJECTED') return 'REJECTED';
  if (statusParam === 'PUBLISHED') return 'PUBLISHED';
  return 'PENDING_REVIEW';
}

export const DashboardSidebar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = parseActiveType(searchParams.get('type'));
  const status = parseActiveStatus(searchParams.get('status'));

  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();
  const { data: listings = [] } = useMyListings();

  const fullName =
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر';

  const counts = useMemo(() => {
    const getCount = (t: ListingType, s: ListingStatus) =>
      listings.filter((l) => l.type === t && l.status === s).length;

    return {
      pending: getCount(type, 'PENDING_REVIEW'),
      rejected: getCount(type, 'REJECTED'),
      published: getCount(type, 'PUBLISHED'),
    };
  }, [listings, type]);

  const navigate = (next: { nextType?: ListingType; nextStatus?: ListingStatus }) => {
    const nextType = next.nextType ?? type;
    const nextStatus = next.nextStatus ?? status;
    router.push(`${ROUTES.DASHBOARD_LISTINGS}?type=${nextType}&status=${nextStatus}`);
  };

  const tabClass = (active: boolean) =>
    cn(
      'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
      active
        ? 'bg-gradient-to-b from-accent/30 to-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(249,115,22,0.24)]'
        : 'text-foreground hover:bg-secondary/70'
    );

  const statusBtnClass = (active: boolean) =>
    cn(
      'flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold transition',
      active ? 'bg-secondary/90 text-foreground' : 'text-muted-foreground hover:bg-secondary/60'
    );

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">کاربر فعال</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                <UserRound className="size-3.5" />
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-4 p-4">
          <div className="space-y-3">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">آگهی‌ها</p>

            <div className="flex gap-2">
              <button
                type="button"
                className={tabClass(type === 'SELL')}
                onClick={() => navigate({ nextType: 'SELL' })}
              >
                <LayoutList className="size-[18px] shrink-0" />
                آگهی‌های فروش من
              </button>
              <button
                type="button"
                className={tabClass(type === 'BUY')}
                onClick={() => navigate({ nextType: 'BUY' })}
              >
                <ShoppingBag className="size-[18px] shrink-0" />
                آگهی‌های خرید من
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={statusBtnClass(status === 'REJECTED')}
                onClick={() => navigate({ nextStatus: 'REJECTED' })}
              >
                <X className="size-3.5" />
                رد شده
              </button>
              <button
                type="button"
                className={statusBtnClass(status === 'PUBLISHED')}
                onClick={() => navigate({ nextStatus: 'PUBLISHED' })}
              >
                <CheckCircle2 className="size-3.5" />
                تایید شده
              </button>
              <button
                type="button"
                className={statusBtnClass(status === 'PENDING_REVIEW')}
                onClick={() => navigate({ nextStatus: 'PENDING_REVIEW' })}
              >
                <Clock3 className="size-3.5" />
                در انتظار تایید
                {counts.pending > 0 ? (
                  <span className="mr-auto inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-[10px] font-extrabold text-primary-foreground">
                    {counts.pending}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">سکشن‌ها</p>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              خریداران
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              فروشندگان
            </Link>
            <Link
              href="#"
              className={cn(
                'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary/70'
              )}
            >
              قیمت های به روز
            </Link>
          </div>

          <div className="space-y-2">
            <p className="px-2 pb-1 text-xs font-extrabold text-muted-foreground">حساب کاربری</p>
            <Link href="#" className={cn(tabClass(false))}>
              <UserRound className="size-[18px] shrink-0" />
              اطلاعات حساب
            </Link>
            <button
              type="button"
              className={cn(tabClass(false), 'w-full text-destructive hover:bg-destructive/10')}
              onClick={() => logout()}
            >
              <LogOut className="size-[18px] shrink-0" />
              خروج
            </button>
          </div>
        </nav>
      </div>
    </aside>
  );
};

('use client');

import { ROUTES } from '@/constants';
import { useLogout, useMe } from '@/hooks';
import { cn } from '@/utils';
import {
  Briefcase,
  Clock3,
  FilePenLine,
  Gavel,
  LayoutList,
  LogOut,
  Settings2,
  ShoppingBag,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType } from 'react';

interface SidebarItem {
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string;
  destructive?: boolean;
}

interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

const sidebarGroups: SidebarGroup[] = [
  {
    title: 'آگهی‌ها',
    items: [
      {
        title: 'آگهی‌های من',
        href: ROUTES.DASHBOARD_MY_LISTINGS,
        icon: LayoutList,
      },
      {
        title: 'آگهی‌های در انتظار تایید',
        href: ROUTES.DASHBOARD_PENDING_LISTINGS,
        icon: Clock3,
        badge: '۳',
      },
      {
        title: 'پیش‌نویس‌ها',
        href: '#',
        icon: FilePenLine,
      },
    ],
  },
  {
    title: 'فعالیت‌ها',
    items: [
      {
        title: 'درخواست‌های خرید',
        href: '#',
        icon: ShoppingBag,
      },
      {
        title: 'مزایده‌ها',
        href: '#',
        icon: Gavel,
      },
      {
        title: 'مناقصه‌ها',
        href: '#',
        icon: Briefcase,
      },
    ],
  },
  {
    title: 'حساب کاربری',
    items: [
      {
        title: 'اطلاعات حساب',
        href: '#',
        icon: UserRound,
      },
      {
        title: 'تنظیمات',
        href: '#',
        icon: Settings2,
      },
      {
        title: 'خروج',
        href: '#logout',
        icon: LogOut,
        destructive: true,
      },
    ],
  },
];

export const DashboardSidebar = () => {
  const pathname = usePathname();
  const { data: profile } = useMe();
  const { mutate: logout } = useLogout();
  const fullName =
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || profile?.name || 'کاربر';

  return (
    <aside className="w-full lg:w-[286px] lg:shrink-0">
      <div className="lg:sticky lg:top-[112px] overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-b from-accent/20 to-card p-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold">
              {fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">{fullName}</p>
              <Link
                href={ROUTES.ONBOARDING}
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-primary"
              >
                <UserRound className="size-3.5" />
                ویرایش پروفایل
              </Link>
            </div>
          </div>
        </div>

        <nav className="space-y-4 p-3">
          {sidebarGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 pb-1 text-xs font-extrabold text-muted-foreground">
                {group.title}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const isLogout = item.href === '#logout';
                const baseClass =
                  'flex min-h-[42px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition';

                if (isLogout) {
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => logout()}
                      className={cn(baseClass, 'w-full text-destructive hover:bg-destructive/10')}
                    >
                      <Icon className="size-[18px] shrink-0" />
                      <span>{item.title}</span>
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      baseClass,
                      item.destructive ? 'text-destructive' : 'text-foreground',
                      isActive
                        ? 'bg-gradient-to-b from-accent/30 to-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(249,115,22,0.24)]'
                        : 'hover:bg-secondary/70'
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" />
                    <span className="truncate">{item.title}</span>
                    {item.badge ? (
                      <span className="mr-auto inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-2 text-xs font-extrabold text-primary-foreground">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};
*/
