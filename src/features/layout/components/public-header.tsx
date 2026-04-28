'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { SearchBox } from '@/shared/components';
import { useLogout, useMe } from '@/shared/hooks/queries/use-auth';
import { cn } from '@/shared/utils/cn';
import { useAuthStore } from '@/store';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Box,
  ChevronDown,
  FileText,
  Hammer,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  Plus,
  Search,
  TrendingUp,
  UserCheck,
  UserCircle2,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const navItems = [
  { title: 'خانه', href: ROUTES.HOME, icon: Home },
  { title: 'آگهی ها', href: ROUTES.LISTINGS, icon: Megaphone },
  { title: 'قیمت های به روز', href: ROUTES.PRICES, icon: TrendingUp },
  { title: 'خریداران', href: '#', icon: Users },
  { title: 'فروشندگان', href: '#', icon: UserCheck },
] as const;

function buildAvatarUrl(avatarPath?: string | null) {
  if (!avatarPath) return null;
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) return avatarPath;
  const baseUrl = config.api.baseUrl.replace(/\/api\/?$/, '');
  return `${baseUrl}${avatarPath.startsWith('/') ? avatarPath : `/${avatarPath}`}`;
}

export const PublicHeader = () => {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();
  const { data: me, isLoading: isMeLoading, isError: isMeError } = useMe();
  const { mutate: logout, isPending: isLogoutPending } = useLogout();
  const [showSecondaryNav, setShowSecondaryNav] = useState(true);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const shouldShowAuthLoading = isAuthenticated && isMeLoading;
  const shouldShowAuthenticatedMenu = isAuthenticated && !isMeLoading && !isMeError && Boolean(me);
  const shouldShowGuestActions =
    !isAuthenticated || (isAuthenticated && !isMeLoading && (isMeError || !me));

  const profile = (me ?? user) as
    | {
        firstName?: string;
        lastName?: string;
        name?: string;
        avatar?: string | null;
        avatarPath?: string | null;
      }
    | null
    | undefined;
  const firstName = profile?.firstName?.trim() || '';
  const lastName = profile?.lastName?.trim() || '';
  const composedName = [firstName, lastName]
    .filter((part) => part && part !== 'کاربر')
    .join(' ')
    .trim();
  const fallbackName = profile?.name?.trim() || '';
  const fullName = composedName || (fallbackName !== 'کاربر کاربر' ? fallbackName : '') || 'کاربر';
  const avatarUrl = buildAvatarUrl(profile?.avatar ?? profile?.avatarPath);
  const isNavItemActive = (href: string) => {
    if (!href || href.startsWith('#')) return false;
    if (href === ROUTES.HOME) return pathname === ROUTES.HOME;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const isScrollingUp = currentY < lastScrollYRef.current;

      if (currentY <= 70 || isScrollingUp) {
        setShowSecondaryNav(true);
      } else {
        setShowSecondaryNav(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 bg-card/95 backdrop-blur border-b border-border transition-all duration-300',
        isSearchFocused ? 'z-[100]' : 'z-50'
      )}
    >
      {isSearchFocused &&
        mounted &&
        createPortal(
          <button
            type="button"
            className="fixed inset-0 bg-black/60 z-[90] transition-opacity w-full h-full border-0 p-0 cursor-default"
            onClick={() => setIsSearchFocused(false)}
            aria-label="بستن منوی جستجو"
          />,
          document.body
        )}

      {/* اورلی محلی برای تیره کردن کل فضای هدر (شامل پدینگ‌ها و هر دو ردیف) */}
      {isSearchFocused && (
        <div
          className={cn(
            'absolute inset-x-0 top-0 bg-black/60 z-10 transition-opacity',
            showSecondaryNav ? 'h-[132px]' : 'h-[76px]'
          )}
        />
      )}

      <div className="w-full max-w-[1480px] mx-auto px-4 lg:px-5 relative">
        {/* ردیف اول: لوگو + سرچ + اکشن‌ها */}
        <div className="h-[76px] flex items-center justify-between gap-4 relative">
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-2.5 text-2xl font-extrabold text-primary whitespace-nowrap relative z-0"
          >
            <div className="w-8 h-8 flex items-center justify-center bg-primary rounded-md shrink-0">
              <Box className="h-[18px] w-[18px] text-primary-foreground" />
            </div>
            {config.app.name.fa}
          </Link>

          <SearchBox
            placeholder="جستجو در آگهی‌ها و مزایده‌ها..."
            containerClassName="hidden md:flex max-w-[620px]"
            onFocusChange={setIsSearchFocused}
          />

          <div className="flex items-center gap-2.5 shrink-0 relative z-0">
            {shouldShowAuthLoading ? (
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-32 animate-pulse rounded-xl bg-muted" />
                <div className="h-10 w-10 animate-pulse rounded-xl bg-muted" />
              </div>
            ) : shouldShowAuthenticatedMenu ? (
              <DropdownMenu.Root dir="rtl">
                <DropdownMenu.Trigger asChild>
                  <Button
                    variant="ghost"
                    className="gap-2 text-base h-10 px-2.5 max-w-[220px] data-[state=open]:bg-accent"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 overflow-hidden">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full rounded-full bg-muted flex items-center justify-center">
                          <UserCircle2 className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <span className="hidden sm:inline max-w-[140px] truncate">{fullName}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  </Button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 min-w-[190px] rounded-xl border border-border bg-card p-1.5 shadow-md"
                  >
                    <DropdownMenu.Item asChild>
                      <Link
                        href={ROUTES.DASHBOARD}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground outline-none cursor-pointer transition-colors hover:bg-accent focus:bg-accent"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        داشبورد من
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link
                        href={ROUTES.DASHBOARD_ACCOUNT}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground outline-none cursor-pointer transition-colors hover:bg-accent focus:bg-accent"
                      >
                        <UserRound className="h-4 w-4" />
                        حساب کاربری
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-border" />
                    <DropdownMenu.Item asChild>
                      <button
                        type="button"
                        onClick={() => logout()}
                        disabled={isLogoutPending}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive outline-none cursor-pointer transition-colors hover:bg-destructive/10 focus:bg-destructive/10 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <LogOut className="h-4 w-4" />
                        خروج
                      </button>
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : shouldShowGuestActions ? (
              <>
                <Button
                  variant="outline"
                  asChild
                  className="gap-2 text-base h-10 px-4.5 border-border hidden sm:inline-flex"
                >
                  <Link href={ROUTES.LOGIN}>
                    <LogIn className="h-[18px] w-[18px]" />
                    ورود / ثبت‌نام
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="sm:hidden h-10 w-10 p-0"
                  aria-label="ورود"
                >
                  <Link href={ROUTES.LOGIN}>
                    <UserCircle2 className="h-[22px] w-[22px]" />
                  </Link>
                </Button>
              </>
            ) : null}

            <Button asChild className="gap-1.5 text-base h-10 px-4.5">
              <Link
                href={
                  isAuthenticated ? ROUTES.POST_AD : `${ROUTES.LOGIN}?redirect=${ROUTES.POST_AD}`
                }
              >
                <Plus className="h-[18px] w-[18px]" />
                <span className="hidden sm:inline">ثبت آگهی</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* ردیف دوم: لینک‌ها با آیکن */}
      </div>
      <div
        className={`absolute left-0 right-0 top-[76px] bg-card/95 backdrop-blur border-t border-b border-border z-0 ${
          showSecondaryNav ? 'block' : 'hidden'
        }`}
      >
        <div className="w-full max-w-[1480px] mx-auto px-4 lg:px-5">
          <nav dir="rtl" className="h-14 flex items-center justify-start gap-1.5 lg:gap-2">
            {navItems.map(({ title, href, icon: Icon }) => {
              const active = isNavItemActive(href);
              return (
                <Link
                  key={title}
                  href={href}
                  className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-accent text-primary'
                      : 'text-foreground hover:text-primary hover:bg-accent'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {title}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};
