import { ConditionalPublicFooter } from '@/features/layout/components/conditional-public-footer';
import { PublicHeader } from '@/features/layout/components/public-header';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="flex min-h-0 flex-1 flex-col pt-14">{children}</main>
      <ConditionalPublicFooter />
    </div>
  );
}
