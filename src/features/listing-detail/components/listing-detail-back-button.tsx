'use client';

import { Button } from '@/ui/button';
import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ListingDetailBackButton() {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      className="shrink-0"
      aria-label="بازگشت به صفحه قبل"
      onClick={() => router.back()}
    >
      <ArrowRight className="size-4" aria-hidden />
    </Button>
  );
}
