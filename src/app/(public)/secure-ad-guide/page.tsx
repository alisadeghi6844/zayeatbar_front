import { ROUTES } from '@/constants';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import {
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  FileText,
  Headphones,
  List,
  Phone,
  Shield,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';

const GUIDES = [
  {
    id: 'guide-1',
    title: 'شناخت آگهی‌های مشکوک',
    icon: Shield,
    items: [
      {
        type: 'warning',
        text: 'قیمت‌های غیرمتعارف: اگر قیمت یک کالا به طرز مشکوکی پایین‌تر از قیمت بازار است، احتمالاً آگهی جعلی است.',
      },
      {
        type: 'warning',
        text: 'اطلاعات ناقص: آگهی‌هایی که اطلاعات کمی درباره کالا دارند یا از پاسخ به سوالات طفره می‌روند.',
      },
      {
        type: 'warning',
        text: 'تصاویر بی‌کیفیت یا نامتناسب: استفاده از تصاویر اینترنتی به جای عکس واقعی کالا.',
      },
      {
        type: 'warning',
        text: 'فوریت در فروش: فروشنده‌ای که اصرار زیادی بر سرعت فروش دارد و فرصت بررسی نمی‌دهد.',
      },
    ],
  },
  {
    id: 'guide-2',
    title: 'قبل از خرید',
    icon: CheckCircle,
    items: [
      {
        type: 'success',
        text: 'با ثبت‌کننده آگهی تماس بگیرید و سوالات دقیق درباره کالا بپرسید.',
      },
      {
        type: 'success',
        text: 'در صورت امکان، قبل از خرید، کالا را حضوری ببینید و از نزدیک بررسی کنید.',
      },
      {
        type: 'success',
        text: 'درباره قیمت‌های بازار تحقیق کنید تا مطمئن شوید قیمت منصفانه است.',
      },
      {
        type: 'success',
        text: 'از فروشنده بخواهید فاکتور خرید اولیه یا مدارک مالکیت را نشان دهد.',
      },
    ],
  },
  {
    id: 'guide-3',
    title: 'در زمان معامله',
    icon: ShieldCheck,
    items: [
      {
        type: 'success',
        text: 'معامله را در مکان عمومی و شلوغ انجام دهید.',
      },
      {
        type: 'success',
        text: 'پرداخت را به صورت نقدی یا از طریق درگاه‌های بانکی معتبر انجام دهید.',
      },
      {
        type: 'warning',
        text: 'از واریز بیعانه یا پیش‌پرداخت قبل از دریافت کالا خودداری کنید.',
      },
      {
        type: 'warning',
        text: 'اگر فروشنده اصرار بر واریز کامل مبلغ قبل از تحویل دارد، احتیاط کنید.',
      },
    ],
  },
  {
    id: 'guide-4',
    title: 'پس از معامله',
    icon: FileText,
    items: [
      {
        type: 'info',
        text: 'شماره تماس و مشخصات فروشنده را ذخیره کنید.',
      },
      {
        type: 'info',
        text: 'در صورت بروز مشکل، سریعاً با پشتیبانی «بازار ضایعات» تماس بگیرید.',
      },
      {
        type: 'info',
        text: 'آگهی مشکوک یا کلاهبرداری را از طریق دکمه «گزارش» در صفحه آگهی اطلاع دهید.',
      },
    ],
  },
] as const;

const SAFE_TIPS = [
  'هرگز اطلاعات حساب بانکی خود را به دیگران اعلام نکنید.',
  '«بازار ضایعات» هیچ‌گاه از شما درخواست رمز عبور یا کد تأیید نمی‌کند.',
  'در صورت مواجهه با کلاهبرداری، موضوع را به پلیس فتا اطلاع دهید.',
  'توجه داشته باشید که «بازار ضایعات» واسطه پرداخت نیست.',
];

const WARNING_SIGNS = [
  'درخواست واریز بیعانه قبل از رویت کالا',
  'اصرار فروشنده بر عدم بازدید حضوری',
  'قیمت‌های غیرواقعی و بسیار پایین‌تر از بازار',
  'امتناع از ارائه مدارک مالکیت',
  'فشار برای تصمیم‌گیری سریع',
];

export default function SecureAdGuidePage() {
  return (
    <div dir="rtl" className="bg-background px-4 py-8 sm:px-6 md:py-10">
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Link href={ROUTES.HOME} className="hover:text-foreground">
              خانه
            </Link>
            <ChevronLeft className="h-3 w-3" />
            <Link href="#" className="hover:text-foreground">
              راهنما و پشتیبانی
            </Link>
            <ChevronLeft className="h-3 w-3" />
            <span className="font-semibold text-foreground">راهنمای آگهی امن</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary">
            <ShieldCheck className="h-4 w-4" />
            راهنمای معامله امن در «بازار ضایعات»
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[308px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <Card className="border-border p-5 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 text-base font-bold text-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <List className="h-4 w-4" />
                </div>
                فهرست مطالب
              </div>
              <nav className="flex flex-col gap-2">
                {GUIDES.map((guide) => {
                  const Icon = guide.icon;
                  return (
                    <a
                      key={guide.id}
                      href={`#${guide.id}`}
                      className="flex min-h-[42px] items-center gap-3 rounded-md border border-transparent px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/8 hover:text-foreground"
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{guide.title}</span>
                    </a>
                  );
                })}
              </nav>
            </Card>

            <Card className="border-border p-5 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 text-base font-bold text-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Headphones className="h-4 w-4" />
                </div>
                نیاز به راهنمایی دارید؟
              </div>
              <p className="mb-4 text-[13px] leading-relaxed text-muted-foreground">
                تیم پشتیبانی «بازار ضایعات» آماده پاسخ‌گویی به سوالات شما درباره ایمنی معاملات است.
              </p>
              <div className="flex flex-col gap-2.5">
                <Button asChild className="h-10 gap-2 text-sm font-semibold">
                  <Link href={'tel:09935166911'}>
                    <Phone className="h-4 w-4" />
                    ۰۹۹۳۵۱۶۶۹۱۱
                  </Link>
                </Button>
                <Button variant="secondary" asChild className="h-10 gap-2 text-sm font-semibold">
                  <Link href={ROUTES.FAQ}>
                    <FileText className="h-4 w-4" />
                    سوالات متداول
                  </Link>
                </Button>
              </div>
            </Card>
          </aside>

          <div className="min-w-0">
            <Card className="mb-5 border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div
                className="rounded-b-ee rounded-t-lg bg-card p-5 md:p-7"
                style={{
                  background:
                    'linear-gradient(180deg, color-mix(in srgb, var(--card) 90%, var(--primary) 10%) 0%, var(--card) 100%)',
                }}
              >
                <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                  <h1 className="text-[28px] font-extrabold leading-[1.35] text-foreground sm:text-[32px] md:text-[36px]">
                    راهنمای آگهی امن
                  </h1>
                </div>
                <p className="text-[14px] leading-7 text-muted-foreground sm:text-[15px] sm:leading-8">
                  در «بازار ضایعات»، امنیت معاملات برای ما اهمیت بالایی دارد. این راهنما به شما کمک
                  می‌کند تا با شناخت نشانه‌های آگهی‌های مشکوک و رعایت نکات ایمنی، معاملات امن‌تری انجام
                  دهید.
                </p>
              </div>
            </Card>

            <Card className="mb-6 border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="border-b border-border px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-foreground">نشانه‌های آگهی مشکوک</h2>
                    <p className="text-sm text-muted-foreground">این نشانه‌ها را جدی بگیرید</p>
                  </div>
                </div>
              </div>
              <div className="px-5 py-5 md:px-7">
                <ul className="space-y-3">
                  {WARNING_SIGNS.map((sign) => (
                    <li
                      key={sign}
                      className="flex items-start gap-3 text-[14px] text-muted-foreground"
                    >
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                      <span>{sign}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            {GUIDES.map((guide) => {
              const Icon = guide.icon;
              return (
                <Card
                  key={guide.id}
                  id={guide.id}
                  className="mb-6 border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
                >
                  <div className="border-b border-border px-5 py-5 md:px-7">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-[18px] font-extrabold text-foreground sm:text-xl">
                        {guide.title}
                      </h2>
                    </div>
                  </div>
                  <div className="px-5 py-5 md:px-7">
                    <ul className="space-y-3">
                      {guide.items.map((item, itemIdx) => (
                        <li
                          key={`${guide.id}-${itemIdx}`}
                          className="flex items-start gap-3 text-[14px] leading-relaxed"
                        >
                          {item.type === 'warning' ? (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                          ) : item.type === 'success' ? (
                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                          )}
                          <span
                            className={
                              item.type === 'warning' ? 'text-muted-foreground' : 'text-foreground'
                            }
                          >
                            {item.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              );
            })}

            <Card className="border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="border-b border-border px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h2 className="text-[18px] font-extrabold text-foreground sm:text-xl">
                    نکات کلیدی امنیت
                  </h2>
                </div>
              </div>
              <div className="px-5 py-5 md:px-7">
                <ul className="space-y-3">
                  {SAFE_TIPS.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-3 text-[14px] leading-relaxed text-foreground"
                    >
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
