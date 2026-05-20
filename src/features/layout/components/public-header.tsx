'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { dashboardListingsPath } from '@/features/post-ad/utils/listing-ad-routes';
import {
  isPostAdFlowPath,
  listingTypeFromPostAdPath,
} from '@/features/post-ad/utils/post-ad-layout';
import { buildAvatarDisplayUrl } from '@/lib/build-avatar-display-url';
import { SearchBox } from '@/shared/components';
import {
  MobileScreenBackButton,
  MobileScreenHeader,
} from '@/shared/components/layout/mobile-screen-header';
import { useLogout, useMe } from '@/shared/hooks/queries/use-auth';
import { cn } from '@/shared/utils/cn';
import { useAuthStore } from '@/store';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Calculator,
  ChevronDown,
  FileText,
  Hammer,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  Phone,
  Plus,
  TrendingUp,
  UserCheck,
  UserCircle2,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const navItems = [
  { title: 'خانه', href: ROUTES.HOME, icon: Home },
  { title: 'آگهی ها', href: ROUTES.LISTINGS, icon: Megaphone },
  { title: 'قیمت های به روز', href: ROUTES.PRICES, icon: TrendingUp },
  { title: 'خریداران', href: ROUTES.BUYERS, icon: Users },
  { title: 'فروشندگان', href: ROUTES.SELLERS, icon: UserCheck },
  { title: 'درباره ما', href: ROUTES.ABOUT, icon: FileText },
  { title: 'تماس با ما', href: ROUTES.CONTACT, icon: Phone },
] as const;

function MobileNavMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground"
      aria-label="باز کردن منو"
    >
      <span className="flex flex-col items-center justify-center gap-1">
        <span className="block h-[2px] w-4 rounded-full bg-current" />
        <span className="block h-[2px] w-4 rounded-full bg-current" />
        <span className="block h-[2px] w-4 rounded-full bg-current" />
      </span>
    </button>
  );
}

export const PublicHeader = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { data: me, isLoading: isMeLoading, isError: isMeError } = useMe();
  const { mutate: logout, isPending: isLogoutPending } = useLogout();
  const [showSecondaryNav, setShowSecondaryNav] = useState(true);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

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
  const avatarUrl = buildAvatarDisplayUrl(profile?.avatar, profile?.avatarPath);
  const isLoginPage = pathname === ROUTES.LOGIN;
  const isListingDetailPage = /^\/listings\/[^/]+$/.test(pathname);
  const isMarketUserProfilePage = /^\/users\/[^/]+$/.test(pathname);
  /** موبایل: همان الگوی هدر داشبورد — بازگشت + لوگو */
  const isMarketUsersCatalogPage =
    pathname === ROUTES.BUYERS ||
    pathname === ROUTES.SELLERS ||
    pathname.startsWith(`${ROUTES.BUYERS}/`) ||
    pathname.startsWith(`${ROUTES.SELLERS}/`);
  const isBlogListPage = pathname === ROUTES.BLOG;
  const isBlogPostPage = /^\/blog\/[^/]+$/.test(pathname);
  const isBlogSectionPage = isBlogListPage || isBlogPostPage;
  const isScrapPriceCalculatorPage = pathname === ROUTES.SCRAP_PRICE_CALCULATOR;
  const isPublicPricesPage = pathname === ROUTES.PRICES;
  const isPostAdFlowPage = isPostAdFlowPath(pathname);
  const usesMobileBackLogoHeader =
    isLoginPage ||
    isMarketUsersCatalogPage ||
    isBlogSectionPage ||
    isScrapPriceCalculatorPage ||
    isPublicPricesPage ||
    isPostAdFlowPage;
  /** فقط کاتالوگ عمومی آگهی‌ها (`/listings`)، نه تک‌آگهی */
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const isPublicListingsCatalogPage = normalizedPath === ROUTES.LISTINGS;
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
        isSearchFocused ? 'z-[100]' : 'z-50',
        (isListingDetailPage || isMarketUserProfilePage) && 'hidden md:block'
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
            // mobile: فقط ارتفاع خود هدر، تا روی محتوا نیفته
            showSecondaryNav ? 'h-[68px] md:h-[110px]' : 'h-[60px] md:h-[70px]'
          )}
        />
      )}

      <div className="relative mx-auto w-full max-w-[1480px] px-3 sm:px-4 lg:px-5">
        {/* موبایل: در لاگین دکمه بازگشت + لوگو، در بقیه صفحات جستجو */}
        <div
          className={cn(
            'flex items-center gap-2 md:hidden',
            usesMobileBackLogoHeader ? 'h-14' : 'h-[66px]'
          )}
        >
          {usesMobileBackLogoHeader ? (
            <div className="relative h-14 w-full shrink-0">
              <MobileScreenHeader
                position="fixed"
                zIndexClass="z-[60]"
                left={
                  isPostAdFlowPage ? (
                    <MobileScreenBackButton
                      onBack={() =>
                        router.push(dashboardListingsPath(listingTypeFromPostAdPath(pathname)))
                      }
                    />
                  ) : isMarketUsersCatalogPage ||
                    isBlogSectionPage ||
                    isScrapPriceCalculatorPage ||
                    isPublicPricesPage ? (
                    <MobileScreenBackButton
                      onBack={isBlogPostPage ? () => router.push(ROUTES.BLOG) : undefined}
                    />
                  ) : undefined
                }
                right={
                  <div className="inline-flex min-w-0 items-center gap-2">
                    <Link
                      href={ROUTES.HOME}
                      className={cn(
                        'inline-flex min-w-0 shrink items-center',
                        !isLoginPage && 'text-primary'
                      )}
                      aria-label="صفحه اصلی"
                    >
                      <Image
                        src={config.branding.logoPath}
                        alt="Logo"
                        width={120}
                        height={36}
                        className={cn(
                          'w-auto max-w-[min(42vw,7.5rem)]',
                          isLoginPage ? 'h-8' : 'h-9'
                        )}
                        priority
                      />
                    </Link>
                    <MobileNavMenuButton onClick={() => setIsMobileMenuOpen(true)} />
                  </div>
                }
              />
            </div>
          ) : (
            <>
              {!isPublicListingsCatalogPage ? (
                <MobileNavMenuButton onClick={() => setIsMobileMenuOpen(true)} />
              ) : null}
              <SearchBox
                placeholder="جستجو در آگهی‌ها و مزایده‌ها..."
                containerClassName={cn(
                  'flex min-w-0 flex-1 max-w-none h-[46px] rounded-xl px-3.5 gap-2',
                  isPublicListingsCatalogPage && 'w-full min-w-0'
                )}
                iconSize={20}
                onFocusChange={setIsSearchFocused}
              />
            </>
          )}
        </div>

        {/* دسکتاپ/تبلت: لوگو + سرچ + اکشن‌ها */}
        <div className="relative hidden h-[64px] items-center justify-between gap-4 md:flex md:max-[998px]:h-[62px] md:max-[998px]:gap-2.5">
          <div className="relative z-0 flex shrink-0 items-center gap-2">
            <Link
              href={ROUTES.HOME}
              className="flex shrink-0 items-center "
              aria-label={config.app.name.fa}
            >
              <img
                src={config.branding.logoPath}
                alt=""
                width={320}
                height={90}
                className="h-[45px] w-auto max-w-[min(21rem,38vw)] shrink-0 object-contain object-right md:max-[998px]:h-14 md:max-[998px]:max-h-14 md:max-[998px]:max-w-[min(18rem,46vw)]"
                decoding="async"
              />
            </Link>
          </div>

          <SearchBox
            placeholder="جستجو در آگهی‌ها و مزایده‌ها..."
            containerClassName="flex max-w-[700px] md:max-[1120px]:max-w-[520px]"
            onFocusChange={setIsSearchFocused}
          />

          <div className="relative z-0 flex shrink-0 items-center gap-1.5 md:gap-2.5">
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
                    className="h-10 max-w-[220px] gap-2 px-2.5 text-base data-[state=open]:bg-accent md:max-[998px]:h-9 md:max-[998px]:max-w-[190px] md:max-[998px]:px-2"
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
                        href={ROUTES.DASHBOARD_ACCOUNT}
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
                  className="hidden h-10 gap-2 border-border px-4.5 text-base sm:inline-flex md:max-[998px]:h-9 md:max-[998px]:px-3.5 md:max-[998px]:text-sm"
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

            <Button
              asChild
              className="h-10 gap-1.5 px-4.5 text-base md:max-[998px]:h-9 md:max-[998px]:px-3.5 md:max-[998px]:text-sm"
            >
              <Link
                href={
                  isAuthenticated ? ROUTES.POST_AD : `${ROUTES.LOGIN}?redirect=${ROUTES.POST_AD}`
                }
              >
                <Plus className="h-[18px] w-[18px]" />
                <span className="hidden sm:inline">ثبت رایگان آگهی</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* ردیف دوم: لینک‌ها با آیکن */}
      </div>
      <div
        className={`absolute left-0 right-0 top-[64px] z-0 hidden border-y border-border bg-card/95 backdrop-blur md:block md:max-[998px]:top-[62px] ${
          showSecondaryNav ? 'block' : 'hidden'
        }`}
      >
        <div className="mx-auto w-full max-w-[1480px] px-3 sm:px-4 lg:px-5">
          <nav
            dir="rtl"
            className="flex h-12 items-center justify-between gap-2 overflow-x-auto scrollbar-none md:max-[998px]:h-12 md:max-[998px]:gap-1.5 lg:gap-2"
          >
            <div className="flex min-w-0 items-center justify-start gap-1.5 md:max-[998px]:gap-1 lg:gap-2">
              {navItems.map(({ title, href, icon: Icon }) => {
                const active = isNavItemActive(href);
                return (
                  <Link
                    key={title}
                    href={href}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors md:max-[998px]:px-2 md:max-[998px]:py-1.5 md:max-[998px]:text-[13px] lg:px-3 ${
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
            </div>
            <Link
              href={ROUTES.SCRAP_PRICE_CALCULATOR}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-bold whitespace-nowrap text-orange-600 transition-colors hover:bg-orange-500/10 hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-400 md:max-[998px]:px-2 md:max-[998px]:py-1.5 md:max-[998px]:text-[13px] lg:px-3',
                isNavItemActive(ROUTES.SCRAP_PRICE_CALCULATOR) && 'bg-orange-500/10'
              )}
            >
              <Calculator className="h-4 w-4 shrink-0" aria-hidden />
              محاسبه قیمت ضایعات
            </Link>
          </nav>
        </div>
      </div>
      {mounted &&
        isMobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-[110] md:hidden" dir="rtl">
            <button
              type="button"
              className="absolute inset-0 h-full w-full border-0 bg-black/60 p-0"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="بستن منوی موبایل"
            />
            <aside className="absolute right-0 top-0 h-full w-[min(88vw,340px)] overflow-y-auto border-l border-border bg-card p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-extrabold text-foreground">منو</p>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-foreground"
                  aria-label="بستن منو"
                >
                  <X className="size-4" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map(({ title, href, icon: Icon }) => {
                  const active = isNavItemActive(href);
                  return (
                    <Link
                      key={title}
                      href={href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold',
                        active ? 'bg-accent text-primary' : 'text-foreground hover:bg-accent/70'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {title}
                    </Link>
                  );
                })}
                <Link
                  href={ROUTES.SCRAP_PRICE_CALCULATOR}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold',
                    isNavItemActive(ROUTES.SCRAP_PRICE_CALCULATOR)
                      ? 'bg-accent text-primary'
                      : 'text-foreground hover:bg-accent/70'
                  )}
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  محاسبه قیمت ضایعات
                </Link>
              </nav>
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
};
