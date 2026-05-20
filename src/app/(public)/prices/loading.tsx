import { PublicPricesPageSkeleton } from '@/features/prices/components/public-prices-page-skeleton';

export default function PublicPricesLoading() {
  return (
    <div className="min-h-screen w-full bg-secondary/10 pb-20 font-body text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-10 lg:px-8">
        <PublicPricesPageSkeleton />
      </div>
    </div>
  );
}
