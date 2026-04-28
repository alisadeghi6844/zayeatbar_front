'use client';

import { ROUTES } from '@/constants';
import { DashboardHeader } from '@/features/dashboard/components/dashboard-header';
import { DashboardSidebar } from '@/features/dashboard/components/dashboard-sidebar';
import { useMe } from '@/shared/hooks';
import { useAuthStore } from '@/store';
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

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,hsl(var(--accent)/0.25)_0%,transparent_28%),linear-gradient(180deg,hsl(var(--secondary)/0.45)_0%,hsl(var(--background))_180px)]">
      <DashboardHeader />
      <div className="mx-auto w-full max-w-[1680px] px-3 pb-10 pt-20 lg:px-4">
        <div className="flex flex-col gap-5 lg:flex-row">
          <DashboardSidebar />
          <main className="min-h-0 min-w-0 flex-1">{children}</main>
        </div>
      </div>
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
