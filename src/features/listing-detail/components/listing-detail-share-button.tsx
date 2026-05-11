'use client';

import { useToast } from '@/hooks';
import { Button } from '@/ui/button';
import { Share2 } from 'lucide-react';

type ListingDetailShareButtonProps = {
  title: string;
  /** پیام toast هنگام کپی لینک (مرورگرهای بدون Web Share API) */
  copyToastTitle?: string;
};

export function ListingDetailShareButton({
  title,
  copyToastTitle = 'لینک آگهی کپی شد',
}: ListingDetailShareButtonProps) {
  const { toast } = useToast();

  async function handleShare() {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          toast({ title: 'اشتراک‌گذاری انجام نشد', variant: 'destructive' });
        }
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: copyToastTitle });
    } catch {
      toast({ title: 'کپی لینک ممکن نشد', variant: 'destructive' });
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-auto shrink-0 gap-0 p-2 text-muted-foreground hover:text-foreground"
      onClick={handleShare}
      aria-label="اشتراک‌گذاری یا کپی لینک آگهی"
    >
      <Share2 className="size-5" aria-hidden />
    </Button>
  );
}
