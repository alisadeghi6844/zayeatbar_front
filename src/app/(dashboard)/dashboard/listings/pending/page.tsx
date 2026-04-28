'use client';

import { ROUTES } from '@/constants';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PendingListingsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(`${ROUTES.DASHBOARD_LISTINGS}/sell?tab=pending`);
  }, [router]);

  return (
    <div className="flex items-center justify-center rounded-2xl border border-border bg-card p-12">
      <div className="size-8 animate-spin rounded-full border-2 border-primary border-b-transparent" />
    </div>
  );
}
