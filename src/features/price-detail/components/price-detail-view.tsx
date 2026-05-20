import { PriceDetailBreadcrumb } from '@/features/price-detail/components/price-detail-breadcrumb';
import { PriceDetailChart } from '@/features/price-detail/components/price-detail-chart';
import { PriceDetailFaq } from '@/features/price-detail/components/price-detail-faq';
import { PriceDetailHeroCard } from '@/features/price-detail/components/price-detail-hero-card';
import { PriceDetailSidebar } from '@/features/price-detail/components/price-detail-sidebar';
import type { PublicPriceProductDetail } from '@/lib/public-prices-fetch';
import type { ReactNode } from 'react';

type PriceDetailViewProps = {
  detail: PublicPriceProductDetail;
  relatedListingsSection: ReactNode;
};

export function PriceDetailView({ detail, relatedListingsSection }: PriceDetailViewProps) {
  return (
    <main className="min-h-screen w-full bg-secondary/30 pb-16 sm:pb-20">
      <div className="mx-auto max-w-[1200px] px-3 pt-4 sm:px-8 sm:pt-8">
        <PriceDetailBreadcrumb detail={detail} />

        {/*
          موبایل: هیرو → خلاصه قیمت (سایدبار) → نمودارها
          دسکتاپ: ستون چپ هیرو+نمودار، ستون راست سایدبار چسبان
        */}
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
          <PriceDetailHeroCard detail={detail} />
          <PriceDetailSidebar detail={detail} />
          <div className="min-w-0 lg:col-start-1">
            <PriceDetailChart productId={detail.productId} />
          </div>
        </div>

        {relatedListingsSection}

        <PriceDetailFaq />
      </div>
    </main>
  );
}
