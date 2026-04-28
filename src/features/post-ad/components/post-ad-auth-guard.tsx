'use client';

import { ROUTES } from '@/constants';
import { NextLoading } from '@/shared/components/common/next-loading';
import { useMe } from '@/shared/hooks/queries/use-auth';
import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type PostAdAuthGuardProps = {
  children: React.ReactNode;
};

export function PostAdAuthGuard({ children }: PostAdAuthGuardProps) {
  const { isAuthenticated } = useAuthStore();
  const { isLoading: isLoadingProfile, isError: meError, data: meData } = useMe();
  const router = useRouter();

  useEffect(() => {
    const currentPath = window.location.pathname;
    const loginUrl = `${ROUTES.LOGIN}?redirect=${currentPath}`;

    if (!isAuthenticated) {
      router.replace(loginUrl);
      return;
    }

    if (isLoadingProfile) return;

    if (meError || !meData) {
      router.replace(loginUrl);
    }
  }, [isAuthenticated, isLoadingProfile, meError, meData, router]);

  if (isAuthenticated && isLoadingProfile) {
    return <NextLoading title="در حال بررسی دسترسی شما" />;
  }

  if (!isAuthenticated || meError || !meData) {
    return null;
  }

  return <>{children}</>;
}
