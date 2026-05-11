'use client';

import { ROUTES } from '@/constants';
import type { ListingType } from '@/types';
import { ImagePlus, LayoutList, ShoppingBag, UserRound } from 'lucide-react';
import type { ComponentType } from 'react';

type ListingsHrefCtx = {
  listingsHref: (type: ListingType) => string;
};

export type DashboardSidebarItem = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  iconClassName?: string;
  href: (ctx: ListingsHrefCtx) => string;
  isActive: (pathname: string, ctx: ListingsHrefCtx) => boolean;
};

export type DashboardSidebarSection = {
  id: string;
  title?: string;
  wrapperClassName: string;
  itemsWrapperClassName?: string;
  items: DashboardSidebarItem[];
};

export const dashboardSidebarSections: DashboardSidebarSection[] = [
  // {
  //   id: 'dashboard',
  //   wrapperClassName: 'space-y-1.5',
  //   items: [
  //     {
  //       id: 'dashboard',
  //       label: 'داشبورد',
  //       icon: LayoutDashboard,
  //       iconClassName: 'size-4 shrink-0',
  //       href: () => ROUTES.DASHBOARD,
  //       isActive: (pathname) => pathname === ROUTES.DASHBOARD,
  //     },
  //   ],
  // },
  {
    id: 'listings',
    title: 'آگهی‌ها',
    wrapperClassName: 'space-y-2',
    itemsWrapperClassName: 'space-y-1.5',
    items: [
      {
        id: 'sell',
        label: 'آگهی‌های فروش من',
        icon: LayoutList,
        iconClassName: 'size-4 shrink-0',
        href: ({ listingsHref }) => listingsHref('SELL'),
        isActive: (pathname, { listingsHref }) => pathname === listingsHref('SELL'),
      },
      {
        id: 'buy',
        label: 'آگهی‌های خرید من',
        icon: ShoppingBag,
        iconClassName: 'size-4 shrink-0',
        href: ({ listingsHref }) => listingsHref('BUY'),
        isActive: (pathname, { listingsHref }) => pathname === listingsHref('BUY'),
      },
      {
        id: 'special-banners',
        label: 'بنرهای من',
        icon: ImagePlus,
        iconClassName: 'size-4 shrink-0',
        href: () => ROUTES.DASHBOARD_SPECIAL_BANNERS,
        isActive: (pathname) => pathname === ROUTES.DASHBOARD_SPECIAL_BANNERS,
      },
    ],
  },
  {
    id: 'account',
    title: 'حساب کاربری',
    wrapperClassName: 'space-y-1.5',
    items: [
      {
        id: 'account-info',
        label: 'اطلاعات حساب',
        icon: UserRound,
        iconClassName: 'size-4 shrink-0',
        href: () => ROUTES.DASHBOARD_ACCOUNT,
        isActive: (pathname) =>
          pathname === ROUTES.DASHBOARD_ACCOUNT ||
          pathname.startsWith(`${ROUTES.DASHBOARD_ACCOUNT}/`),
      },
    ],
  },
];
