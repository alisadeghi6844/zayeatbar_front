'use client';

import { PostAdAuthGuard } from '@/features/post-ad/components';
import { NextLoading } from '@/shared/components/common/next-loading';
import dynamic from 'next/dynamic';

const SaleAdFlow = dynamic(
  () => import('@/features/post-ad/components/sale-ad-flow').then((module) => module.SaleAdFlow),
  {
    loading: () => <NextLoading title="در حال آماده‌سازی فرم ثبت آگهی" />,
  }
);

export default function PostAdBuyPage() {
  return (
    <PostAdAuthGuard>
      <div className="min-h-dvh bg-background pt-14 md:min-h-[calc(100vh-76px)] md:pt-0">
        <SaleAdFlow listingType="BUY" />
      </div>
    </PostAdAuthGuard>
  );
}
