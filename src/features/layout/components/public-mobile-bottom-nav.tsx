'use client';

import { ROUTES } from '@/constants';
import { useAuthStore } from '@/store';
import { cn } from '@/utils';
import { Home, LogIn, Megaphone, PlusCircle, TrendingUp, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const mobileNavItems = [
  { title: 'خانه', href: ROUTES.HOME, icon: Home },
  { title: 'آگهی ها', href: ROUTES.LISTINGS, icon: Megaphone },
  { title: 'ثبت آگهی', href: ROUTES.POST_AD, icon: PlusCircle },
  { title: 'قیمت', href: ROUTES.PRICES, icon: TrendingUp },
] as const;

export function PublicMobileBottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();
  const isListingDetailPage = /^\/listings\/[^/]+$/.test(pathname);
  const isMarketUserProfilePage = /^\/users\/[^/]+$/.test(pathname);

  if (isListingDetailPage || isMarketUserProfilePage) return null;

  const authHref = isAuthenticated ? ROUTES.DASHBOARD_ACCOUNT : ROUTES.LOGIN;
  const authLabel = isAuthenticated ? 'حساب کاربری' : 'ورود / ثبت نام';
  const AuthIcon = isAuthenticated ? UserRound : LogIn;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 bg-transparent md:hidden">
      <div className="mx-auto max-w-[560px] border-t border-border bg-card/95 px-3 pb-[calc(env(safe-area-inset-bottom)+11px)] pt-2.5 backdrop-blur shadow-[0_-10px_24px_rgba(15,23,42,0.06)] rounded-t-[18px]">
        <div className="grid grid-cols-5 gap-0.5">
          {mobileNavItems.map(({ title, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'relative flex min-h-[60px] flex-col items-center justify-center rounded-2xl px-1.5 text-center text-[12px] font-semibold leading-[1.15] transition-colors',
                  active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/60'
                )}
              >
                {active ? (
                  <span className="absolute -top-1 h-1.5 w-8 rounded-full bg-primary/30" />
                ) : null}
                <Icon className="mb-1 h-[19px] w-[19px]" />
                <span>{title}</span>
              </Link>
            );
          })}
          <Link
            href={authHref}
            className={cn(
              'relative flex min-h-[60px] flex-col items-center justify-center rounded-2xl px-1.5 text-center text-[12px] font-semibold leading-[1.15] transition-colors',
              isActive(authHref)
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted/60'
            )}
          >
            {isActive(authHref) ? (
              <span className="absolute -top-1 h-1.5 w-8 rounded-full bg-primary/30" />
            ) : null}
            <AuthIcon className="mb-1 h-[19px] w-[19px]" />
            <span>{authLabel}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
