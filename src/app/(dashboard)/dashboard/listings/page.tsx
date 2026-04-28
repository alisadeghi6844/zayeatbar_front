'use client';

import { ROUTES } from '@/constants';
import type { ListingType } from '@/types';
import { parseListingTab } from '@/utils/listing-tab';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

function normalizeType(typeParam: string | null): ListingType {
  if (typeParam === 'BUY') return 'BUY';
  return 'SELL';
}

export default function DashboardListingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const type = normalizeType(searchParams.get('type'));
    const tab = parseListingTab(searchParams);
    const path = `${ROUTES.DASHBOARD_LISTINGS}/${type === 'SELL' ? 'sell' : 'buy'}`;
    if (tab === 'all') {
      router.replace(path);
      return;
    }
    router.replace(`${path}?tab=${tab}`);
  }, [router, searchParams]);

  return (
    <div className="flex items-center justify-center rounded-2xl border border-border bg-card p-12">
      <div className="size-8 animate-spin rounded-full border-2 border-primary border-b-transparent" />
    </div>
  );
}
