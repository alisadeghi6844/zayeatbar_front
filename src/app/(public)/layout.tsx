import { ConditionalPublicFooter } from '@/features/layout/components/conditional-public-footer';
import { PublicHeader } from '@/features/layout/components/public-header';
import { PublicMobileBottomNav } from '@/features/layout/components/public-mobile-bottom-nav';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="flex min-h-0 flex-1 flex-col md:pb-20 pt-0 md:pb-0 md:pt-[40px]">
        <div className="">{children}</div>
      </main>
      <div>
        <ConditionalPublicFooter />
      </div>
      <PublicMobileBottomNav />
    </div>
  );
}
