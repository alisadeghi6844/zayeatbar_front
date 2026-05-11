'use client';

import { ROUTES } from '@/constants';
import { listingAbsolutePublicFileUrl } from '@/features/browse-layout/lib/listing-catalog-mappers';
import { useMySpecialBanners } from '@/shared/hooks/queries/use-special-banners';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/ui/modal';
import { cn } from '@/utils';
import { AlertCircle, Calendar, ImagePlus } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

function toPersianDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function statusMeta(status: 'PENDING' | 'APPROVED' | 'REJECTED') {
  switch (status) {
    case 'PENDING':
      return {
        text: 'در انتظار تایید',
        className: 'bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/25',
      };
    case 'APPROVED':
      return {
        text: 'تایید شده',
        className: 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/25',
      };
    case 'REJECTED':
      return {
        text: 'رد شده',
        className: 'bg-destructive/10 text-destructive ring-1 ring-destructive/20',
      };
    default:
      return { text: status, className: 'bg-muted text-muted-foreground ring-1 ring-border' };
  }
}

export default function DashboardSpecialBannersPage() {
  const { data: items = [], isLoading } = useMySpecialBanners();
  const [rejectReason, setRejectReason] = useState<{ title: string; reason: string } | null>(null);

  const sorted = useMemo(() => {
    return [...(items ?? [])].sort((a, b) => {
      const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bt - at;
    });
  }, [items]);

  return (
    <div className="space-y-4" dir="rtl">
      <section className="overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 p-5 shadow-[0_18px_36px_rgba(15,23,42,0.06)] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold text-primary">
              <ImagePlus className="size-4" aria-hidden />
              بنرهای من
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              وضعیت تایید/رد درخواست‌های بنر ویژه را اینجا ببینید.
            </p>
          </div>
          <Button asChild className="h-11 px-5 text-sm font-extrabold">
            <Link href={ROUTES.SPECIAL_BANNERS_NEW}>ثبت بنر ویژه جدید</Link>
          </Button>
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      ) : sorted.length ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((item) => {
            const meta = statusMeta(item.status);
            const imageUrl = item.image?.publicPath
              ? listingAbsolutePublicFileUrl(item.image.publicPath)
              : null;
            const hasRejectReason = Boolean(item.rejectReason?.trim());
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-border bg-background shadow-sm"
              >
                <div className="relative h-[148px] w-full bg-muted/40">
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ImagePlus className="size-8" aria-hidden />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/55 to-transparent" />
                  <div className="absolute left-2 top-2">
                    <Badge className={cn(meta.className, 'text-xs')}>{meta.text}</Badge>
                  </div>
                  <div className="absolute bottom-1.5 left-1.5">
                    <Badge
                      className={
                        item.isActive
                          ? 'bg-sky-500/85 text-white ring-1 ring-sky-500/25 text-sm'
                          : 'bg-black/45 text-white ring-1 ring-white/20 text-sm'
                      }
                    >
                      {item.isActive ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </div>
                </div>

                <div className="p-3">
                  <p className="line-clamp-2 text-[15px] font-extrabold text-foreground">
                    {item.title}
                  </p>
                </div>

                <div className="mt-1 grid gap-1.5 px-3 pb-3 text-xs text-muted-foreground sm:grid-cols-2">
                  <p className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" aria-hidden />
                    {toPersianDate(item.createdAt)}
                  </p>
                  <p className="inline-flex items-center gap-1">
                    <span className="font-semibold">نمایش:</span>
                    {item.startAt && item.endAt ? 'زمان‌بندی شده' : '—'}
                  </p>
                </div>

                {item.status === 'REJECTED' && hasRejectReason ? (
                  <div className="mt-1 px-3 pb-3">
                    <button
                      type="button"
                      className="inline-flex min-w-0 max-w-[min(100%,240px)] items-center gap-1 text-start text-[11px] font-medium leading-snug text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition hover:text-destructive hover:decoration-destructive/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      onClick={() => {
                        const reason = item.rejectReason?.trim() || '';
                        if (!reason) return;
                        setRejectReason({ title: item.title, reason });
                      }}
                    >
                      <AlertCircle className="size-3 shrink-0 text-destructive/80" aria-hidden />
                      <span className="min-w-0 truncate">{item.rejectReason?.trim()}</span>
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-base font-extrabold text-foreground">هنوز بنری ثبت نکرده‌اید</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            برای دیده‌شدن بیشتر در صفحه اصلی، اولین درخواست بنر ویژه را ثبت کنید.
          </p>
          <div className="mt-4">
            <Button asChild className="h-11 px-5 text-sm font-extrabold">
              <Link href={ROUTES.SPECIAL_BANNERS_NEW}>ثبت بنر ویژه</Link>
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={!!rejectReason}
        onOpenChange={(open) => {
          if (!open) setRejectReason(null);
        }}
      >
        <ModalContent className="max-w-md" showCloseButton>
          <ModalHeader>
            <ModalTitle>علت رد بنر</ModalTitle>
          </ModalHeader>
          <div className="mt-2 space-y-3 text-start text-sm leading-7 text-foreground">
            {rejectReason?.title ? (
              <p className="font-extrabold text-foreground">{rejectReason.title}</p>
            ) : null}
            {rejectReason?.reason ? (
              <p className="whitespace-pre-wrap rounded-lg border border-border/80 bg-muted/40 p-3 text-[13px] leading-7">
                {rejectReason.reason}
              </p>
            ) : (
              <p className="text-muted-foreground">دلیلی از طرف سیستم ثبت نشده است.</p>
            )}
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setRejectReason(null)}>
              بستن
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
