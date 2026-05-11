'use client';

import { PublicHeader } from '@/features/layout/components/public-header';
import { PublicMobileBottomNav } from '@/features/layout/components/public-mobile-bottom-nav';
import { ROUTES } from '@/shared/constants';
import { cn } from '@/shared/utils/cn';
import { usePathname } from 'next/navigation';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === ROUTES.LOGIN;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main
        className={cn(
          'md:pb-0',
          isLoginPage ? 'h-[calc(100dvh-84px)] overflow-hidden pb-0' : 'pb-20'
        )}
      >
        <div className="">{children}</div>
      </main>
      <PublicMobileBottomNav />
    </div>
  );
}
