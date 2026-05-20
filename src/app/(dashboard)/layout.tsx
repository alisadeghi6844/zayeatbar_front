'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { DashboardHeader } from '@/features/dashboard/components/dashboard-header';
import { DashboardSidebar } from '@/features/dashboard/components/dashboard-sidebar';
import { PublicMobileBottomNav } from '@/features/layout/components/public-mobile-bottom-nav';
import { MobileScreenHeader } from '@/shared/components/layout/mobile-screen-header';
import { useMe } from '@/shared/hooks';
import { useAuthStore } from '@/store';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { isLoading: isLoadingProfile, isError: meError, isFetched } = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isHydrated, setIsHydrated] = useState(false);

  const redirectTarget = (() => {
    const query = searchParams.toString();
    const currentPath = pathname || ROUTES.DASHBOARD;
    if (!query) return currentPath;
    return `${currentPath}?${query}`;
  })();

  const loginUrl = `${ROUTES.LOGIN}?redirect=${encodeURIComponent(redirectTarget)}`;

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setIsHydrated(true);
      return;
    }

    const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
      setIsHydrated(true);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isHydrated || isLoading) return;

    if (!isAuthenticated) {
      router.replace(loginUrl);
    }
  }, [isAuthenticated, isHydrated, isLoading, router, loginUrl]);

  useEffect(() => {
    if (!isHydrated || isLoading || !isAuthenticated) return;
    if (isLoadingProfile || !isFetched) return;

    // اگر توکن داریم ولی `/me` خطا داد یا دیتایی برنگردوند،
    // کاربر را "غیرلاگین" در نظر بگیر بدون پاک کردن توکن‌ها.
    if (meError) {
      router.replace(loginUrl);
    }
  }, [
    isAuthenticated,
    isHydrated,
    isLoading,
    isLoadingProfile,
    isFetched,
    loginUrl,
    meError,
    router,
  ]);

  if (!isHydrated || isLoading || (isAuthenticated && isLoadingProfile)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const useCompactMobileHeader = pathname.startsWith(ROUTES.DASHBOARD);
  const isDashboardAccountMobileSpacing =
    pathname === ROUTES.DASHBOARD_ACCOUNT
      ? 'max-md:pt-0 pt-[10px] md:pt-[84px]'
      : 'pt-[10px] md:pt-[84px]';

  return (
    <div className="h-dvh bg-[radial-gradient(circle_at_top_right,hsl(var(--accent)/0.25)_0%,transparent_28%),linear-gradient(180deg,hsl(var(--secondary)/0.45)_0%,hsl(var(--background))_180px)]">
      <div className="hidden md:block">
        <DashboardHeader />
      </div>
      <div className="md:hidden">
        {useCompactMobileHeader ? (
          <div className="mx-auto w-full max-w-[1480px]">
            <MobileScreenHeader
              position="sticky"
              right={
                <Link
                  href={ROUTES.HOME}
                  className="inline-flex items-center text-primary"
                  aria-label="صفحه اصلی"
                >
                  <Image
                    src={config.branding.logoPath}
                    alt="Logo"
                    width={120}
                    height={36}
                    className="h-9 w-auto"
                    priority
                  />
                </Link>
              }
            />
          </div>
        ) : (
          <DashboardHeader />
        )}
      </div>
      <div
        className={`mx-auto w-full max-w-[1680px] md:px-3 pb-[72px] md:pb-4 lg:px-4 ${
          useCompactMobileHeader
            ? `h-[calc(100dvh-3.5rem-70px)] ${isDashboardAccountMobileSpacing}`
            : /* هدر داشبورد = PublicHeader با دو ردیف دسکتاپ (~۱۳۲px)؛ با فاصله 70px از بالا */
              ' pt-[70px]'
        }`}
      >
        <div className="flex h-full min-h-0 flex-col gap-5 lg:flex-row">
          <div className="hidden md:block">
            <DashboardSidebar />
          </div>
          <main className="min-h-0 min-w-0 flex-1 overscroll-y-contain max-md:px-2">
            {children}
          </main>
        </div>
      </div>
      <PublicMobileBottomNav />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      }
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
