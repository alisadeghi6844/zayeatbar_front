'use client';

import { ROUTES } from '@/constants';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { cn } from '@/utils';
import {
  Bookmark,
  Clock3,
  Eye,
  FileText,
  MapPin,
  MessageSquare,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';

const stats = [
  {
    label: 'آگهی‌های فعال',
    value: '۱۲',
    icon: FileText,
    iconClassName: 'bg-primary/10 text-primary',
  },
  {
    label: 'بازدید کل آگهی‌ها',
    value: '۴,۸۵۰',
    icon: Eye,
    iconClassName: 'bg-emerald-500/10 text-emerald-600',
  },
  {
    label: 'نشان‌شده‌های من',
    value: '۷',
    icon: Bookmark,
    iconClassName: 'bg-amber-500/10 text-amber-600',
  },
  {
    label: 'پیام‌های جدید',
    value: '۳',
    icon: MessageSquare,
    iconClassName: 'bg-rose-500/10 text-rose-600',
  },
] as const;

const recentListings = [
  {
    id: '1',
    title: 'الکتروموتور زیمنس ۱۰۰ اسب بخار',
    category: 'ماشین‌آلات / تجهیزات الکتریکی',
    type: 'فروش',
    status: 'منتشر شده',
    statusTone: 'success' as const,
    views: '۱۲۴',
    action: 'مدیریت',
  },
  {
    id: '2',
    title: 'درخواست خرید ضایعات آهن سنگین',
    category: 'ضایعات فلزی / آهن',
    type: 'درخواست',
    status: 'در انتظار تایید',
    statusTone: 'warning' as const,
    views: '-',
    action: 'ویرایش',
  },
  {
    id: '3',
    title: 'فروش عمده لوله مانیسمان رده ۴۰',
    category: 'قطعات صنعتی / لوله و اتصالات',
    type: 'فروش',
    status: 'منتشر شده',
    statusTone: 'success' as const,
    views: '۸۵۰',
    action: 'مدیریت',
  },
  {
    id: '4',
    title: 'مزایده ۵۰ تن ورق گالوانیزه',
    category: 'ضایعات فلزی / ورق',
    type: 'مزایده',
    status: 'پایان یافته',
    statusTone: 'neutral' as const,
    views: '۱,۲۳۰',
    action: 'آرشیو',
  },
] as const;

const recommendations = [
  {
    id: '1',
    title: 'خریدار عمده ضایعات فولاد آلیاژی در تهران',
    meta: 'آماده خرید فوری',
    image:
      'https://storage.googleapis.com/banani-generated-images/generated-images/aeecb918-7ecd-4708-b0d0-dbd22376f203.jpg',
    alt: 'خریدار ضایعات فولاد',
  },
  {
    id: '2',
    title: 'فروش دستگاه CNC تراش تبریز مدل ۲۰۲۲',
    meta: '۲,۵۰۰,۰۰۰,۰۰۰ تومان',
    image:
      'https://storage.googleapis.com/banani-generated-images/generated-images/75e7c1b2-98c4-47b8-b268-2599c0ccf0dd.jpg',
    alt: 'دستگاه CNC',
  },
  {
    id: '3',
    title: 'مناقصه تامین کابل مسی فشار قوی پروژه جنوب',
    meta: 'مهلت: ۳ روز دیگر',
    image:
      'https://storage.googleapis.com/banani-generated-images/generated-images/5d045d48-37b9-41b1-9917-8574917e2fde.jpg',
    alt: 'کابل صنعتی',
  },
] as const;

const savedListings = [
  {
    id: '1',
    title: 'دستگاه تراش ۲ متری ماشین‌سازی تبریز کارکرده در حد نو',
    price: 'تماس بگیرید',
    location: 'اصفهان، شهرک صنعتی',
    publishedAt: '۲ روز پیش',
    image:
      'https://storage.googleapis.com/banani-generated-images/generated-images/6a869a7a-198d-4e19-89ae-160693b327d8.jpg',
    alt: 'دستگاه تراش',
  },
  {
    id: '2',
    title: 'فروش ۲۰۰ تن ضایعات مس کابلی روکش‌دار با خلوص بالا',
    price: 'توافقی',
    location: 'کرمان، سیرجان',
    publishedAt: '۵ ساعت پیش',
    image:
      'https://storage.googleapis.com/banani-generated-images/generated-images/101e0ce4-ee16-4fa2-8ad5-184ca1b52b31.jpg',
    alt: 'ضایعات مس',
  },
  {
    id: '3',
    title: 'درخواست خرید فوری دیزل ژنراتور ۵۰۰ کاوا کامینز',
    price: 'آماده خرید (بودجه نقد)',
    location: 'تهران، جاده مخصوص',
    publishedAt: 'امروز',
    image:
      'https://storage.googleapis.com/banani-generated-images/generated-images/b05f26ea-cb16-41c8-b73c-bf9616a5a36c.jpg',
    alt: 'تجهیزات صنعتی',
  },
] as const;

function dashboardCardClassName(extra?: string) {
  return cn(
    'overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-card to-secondary/20 shadow-[0_18px_36px_rgba(15,23,42,0.06)]',
    extra
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-4" dir="rtl">
      <section className={dashboardCardClassName('p-5 sm:p-6')}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <span className="inline-flex w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold text-primary">
              داشبورد کاربری
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-[28px]">
                سلام، علی عزیز
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                خلاصه‌ای از آگهی‌ها، تعاملات و پیشنهادهای مرتبط با فعالیت شما در این بخش نمایش داده
                می‌شود.
              </p>
            </div>
          </div>

          <Button asChild className="h-11 px-5 text-sm font-extrabold">
            <Link href={ROUTES.POST_AD} aria-label="ثبت رایگان آگهی جدید">
              <Plus className="size-4" />
              ثبت رایگان آگهی جدید
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className={dashboardCardClassName()}>
              <CardContent className="flex items-center gap-4 p-5">
                <div
                  className={cn(
                    'flex size-12 shrink-0 items-center justify-center rounded-2xl',
                    item.iconClassName
                  )}
                >
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-muted-foreground">{item.label}</p>
                  <p className="mt-1 text-2xl font-black text-foreground">{item.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className={dashboardCardClassName('border-r-4 border-r-primary p-5 sm:p-6')}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="size-7" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-foreground">اشتراک ویژه ۶ ماهه (طلایی)</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                اعتبار تا ۱۴۰۳/۱۲/۲۹ (۴۵ روز باقی‌مانده) • امکان ثبت نامحدود آگهی
              </p>
            </div>
          </div>

          <Button variant="outline" asChild className="h-10 px-4 text-sm font-bold">
            <Link href={ROUTES.DASHBOARD_ACCOUNT}>مدیریت اشتراک</Link>
          </Button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <Card className={dashboardCardClassName()}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-extrabold text-foreground">آگهی‌های اخیر شما</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                جدیدترین وضعیت آگهی‌های ثبت‌شده شما
              </p>
            </div>
            <Link
              href={`${ROUTES.DASHBOARD_LISTINGS}/sell`}
              className="text-sm font-extrabold text-primary hover:opacity-90"
            >
              مشاهده همه
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-right">
              <thead className="bg-secondary/35 text-muted-foreground">
                <tr className="border-b border-border/70">
                  <th className="px-5 py-3 text-xs font-extrabold sm:px-6">عنوان آگهی</th>
                  <th className="px-5 py-3 text-xs font-extrabold sm:px-6">نوع</th>
                  <th className="px-5 py-3 text-xs font-extrabold sm:px-6">وضعیت</th>
                  <th className="px-5 py-3 text-xs font-extrabold sm:px-6">بازدید</th>
                  <th className="px-5 py-3 text-xs font-extrabold sm:px-6">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {recentListings.map((listing) => (
                  <tr key={listing.id} className="border-b border-border/60 last:border-b-0">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="space-y-1">
                        <p className="font-bold text-foreground">{listing.title}</p>
                        <p className="text-xs text-muted-foreground">{listing.category}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-foreground sm:px-6">
                      {listing.type}
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <StatusBadge tone={listing.statusTone}>{listing.status}</StatusBadge>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-foreground sm:px-6">
                      {listing.views}
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <Button variant="outline" size="sm" className="h-8 px-3 text-xs font-bold">
                        {listing.action}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className={dashboardCardClassName()}>
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-extrabold text-foreground">پیشنهادات مرتبط با شما</h2>
              <p className="mt-1 text-xs text-muted-foreground">براساس فعالیت اخیر شما</p>
            </div>
            <button
              type="button"
              className="text-sm font-extrabold text-primary transition hover:opacity-90"
            >
              بروزرسانی
            </button>
          </div>

          <div className="space-y-3 p-4 sm:p-5">
            {recommendations.map((item) => (
              <article
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-border/80 bg-background/80 p-3"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  className="size-[60px] shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-sm font-bold leading-6 text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs font-extrabold text-primary">{item.meta}</p>
                </div>
              </article>
            ))}
          </div>
        </Card>
      </section>

      <section>
        <Card className={dashboardCardClassName()}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-extrabold text-foreground">آگهی‌های نشان‌شده اخیر</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                مواردی که اخیرا برای پیگیری ذخیره کرده‌اید
              </p>
            </div>
            <button
              type="button"
              className="text-sm font-extrabold text-primary transition hover:opacity-90"
            >
              مشاهده همه نشان‌شده‌ها
            </button>
          </div>

          <CardContent className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {savedListings.map((listing) => (
              <article
                key={listing.id}
                className="overflow-hidden rounded-2xl border border-border/80 bg-background"
              >
                <img src={listing.image} alt={listing.alt} className="h-44 w-full object-cover" />
                <div className="flex h-full flex-col p-4">
                  <h3 className="line-clamp-2 text-[15px] font-extrabold leading-7 text-foreground">
                    {listing.title}
                  </h3>
                  <p className="mt-3 text-base font-black text-foreground">{listing.price}</p>

                  <div className="mt-4 flex flex-col gap-2 border-t border-dashed border-border pt-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>{listing.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock3 className="size-3.5 shrink-0" />
                      <span>{listing.publishedAt}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function StatusBadge({
  tone,
  children,
}: {
  tone: 'success' | 'warning' | 'neutral';
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-extrabold',
        tone === 'success' && 'bg-emerald-500/12 text-emerald-700',
        tone === 'warning' && 'bg-amber-500/12 text-amber-700',
        tone === 'neutral' && 'bg-secondary text-secondary-foreground'
      )}
    >
      {children}
    </span>
  );
}
