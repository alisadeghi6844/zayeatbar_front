'use client';

import { ROUTES } from '@/constants';
import { AccountProfilePage } from '@/features/dashboard/components/account-profile-page';
import { dashboardSidebarSections } from '@/features/dashboard/components/dashboard-sidebar-links';
import { PublicMobileBottomNav } from '@/features/layout/components/public-mobile-bottom-nav';
import { useLogout } from '@/hooks';
import {
  SidebarFooterCopyright,
  SidebarFooterEnamad,
  SidebarFooterLegalLinks,
} from '@/shared/components/common/sidebar-footer-legal-links';
import type { ListingType } from '@/types';
import { Calculator, LogOut, UserCheck, Users } from 'lucide-react';
import Link from 'next/link';

export default function DashboardAccountPage() {
  const { mutate: logout } = useLogout();
  const listingsHref = (type: ListingType) =>
    `${ROUTES.DASHBOARD_LISTINGS}/${type === 'SELL' ? 'sell' : 'buy'}`;
  const mobileSections = dashboardSidebarSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.id !== 'dashboard'),
    }))
    .filter((section) => section.items.length > 0);
  const mobileExtraLinks = [
    { id: 'buyers', label: 'خریداران', href: ROUTES.BUYERS, icon: Users },
    { id: 'sellers', label: 'فروشندگان', href: ROUTES.SELLERS, icon: UserCheck },
    {
      id: 'scrap-calculator',
      label: 'محاسبه قیمت ضایعات',
      href: ROUTES.SCRAP_PRICE_CALCULATOR,
      icon: Calculator,
    },
  ] as const;

  return (
    <>
      <div className="space-y-3 pb-24 pt-[20px] md:hidden">
        <section className="px-0">
          <div className="space-y-4">
            {mobileSections.map((section) => (
              <div key={section.id} className="space-y-2">
                {section.title ? (
                  <p className="px-2 text-[13px] font-extrabold text-muted-foreground">
                    {section.title}
                  </p>
                ) : null}
                <div className="flex flex-col gap-[6px]">
                  {section.items.map((item) => (
                    <Link
                      key={item.id}
                      href={
                        item.id === 'account-info'
                          ? ROUTES.DASHBOARD_ACCOUNT_INFO
                          : item.href({ listingsHref })
                      }
                      className="relative flex min-h-11 items-center gap-2 px-2.5 text-[15px] font-semibold text-foreground"
                    >
                      {item.icon ? (
                        <item.icon className="size-4 shrink-0 text-muted-foreground" />
                      ) : null}
                      {item.label}
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 border-b border-border/70" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="space-y-2">
              <p className="px-2 text-[13px] font-extrabold text-muted-foreground">بازار</p>
              <div className="flex flex-col gap-[6px]">
                {mobileExtraLinks.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="relative flex min-h-11 items-center gap-2 px-2.5 text-[15px] font-semibold text-foreground"
                  >
                    <item.icon className="size-4 shrink-0 text-muted-foreground" />
                    {item.label}
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 border-b border-border/70" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-[6px]">
              <button
                type="button"
                onClick={() => logout()}
                className="relative flex min-h-11 w-full items-center gap-2 px-2.5 text-[15px] font-semibold text-destructive"
              >
                <LogOut className="size-4 shrink-0" aria-hidden />
                خروج
              </button>
            </div>
          </div>
        </section>
        <section className="px-0 pt-1">
          <SidebarFooterLegalLinks className="px-1" />
          <SidebarFooterEnamad className="mt-3 px-2" />
          <SidebarFooterCopyright className="mx-1 mt-1.5" />
        </section>
        <PublicMobileBottomNav />
      </div>
      <div className="hidden md:block">
        <AccountProfilePage />
      </div>
    </>
  );
}
