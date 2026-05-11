import { ROUTES } from '@/constants';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import {
  Award,
  ChevronLeft,
  FileText,
  Globe,
  Headphones,
  List,
  Phone,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import Link from 'next/link';

const ABOUT_SECTIONS = [
  {
    id: 'section-1',
    title: 'درباره «بازار ضایعات»',
    content: (
      <>
        <p>
          «بازار ضایعات» یک پلتفرم آنلاین برای خرید و فروش ضایعات و مواد بازیافتی است. ما با هدف
          ایجاد بازاری شفاف، سریع و امن برای فعالان حوزه بازیافت و صنعت، این پلتفرم را راه‌اندازی
          کرده‌ایم.
        </p>
        <p>
          از سال ۱۴۰۳ فعالیت خود را آغاز کرده‌ایم و تاکنون هزاران معامله موفق از طریق پلتفرم ما انجام
          شده است. تیم ما متشکل از افراد با تجربه در حوزه فناوری اطلاعات و صنعت بازیافت است.
        </p>
      </>
    ),
  },
  {
    id: 'section-2',
    title: 'مأموریت ما',
    content: (
      <>
        <p>
          مأموریت ما تسهیل فرآیند خرید و فروش ضایعات برای تمامی افراد و کسب‌وکارها است. ما معتقدیم که
          با ایجاد یک بازار دیجیتال کارآمد، می‌توانیم به چرخه اقتصادی مواد بازیافتی کمک کنیم و در عین
          حال، شفافیت و امنیت معاملات را تضمین نماییم.
        </p>
        <p>
          ما تلاش می‌کنیم تا با ارائه خدمات با کیفیت، بهترین تجربه کاربری را برای خریداران و
          فروشندگان ضایعات فراهم کنیم.
        </p>
      </>
    ),
  },
  {
    id: 'section-3',
    title: 'ارزش‌های ما',
    content: (
      <>
        <ul>
          <li>
            <strong>شفافیت:</strong> ارائه اطلاعات دقیق و صادقانه درباره کالاها و خدمات.
          </li>
          <li>
            <strong>امنیت:</strong> تضمین امنیت معاملات و حفاظت از اطلاعات کاربران.
          </li>
          <li>
            <strong>کیفیت:</strong> ارائه خدمات با بالاترین استانداردهای کیفی.
          </li>
          <li>
            <strong>پشتیبانی:</strong> همراهی مستمر با کاربران در تمامی مراحل.
          </li>
          <li>
            <strong>نوآوری:</strong> استفاده از فناوری‌های روز برای بهبود خدمات.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'section-4',
    title: 'تیم ما',
    content: (
      <>
        <p>
          تیم «بازار ضایعات» متشکل از افرادی با تجربه در حوزه‌های فناوری اطلاعات، بازاریابی دیجیتال و
          صنعت بازیافت است. ما با تکیه بر دانش فنی و شناخت عمیق از نیازهای بازار، تلاش می‌کنیم بهترین
          راه‌حل‌ها را برای کاربران خود ارائه دهیم.
        </p>
        <p>
          دفتر مرکزی ما در تهران قرار دارد و تیم پشتیبانی ما به صورت شبانه‌روزی آماده پاسخ‌گویی به
          شماست.
        </p>
      </>
    ),
  },
] as const;

const STATS = [
  { label: 'آگهی فعال', value: '۵,۰۰۰+' },
  { label: 'کاربر ثبت‌نام شده', value: '۱۲,۰۰۰+' },
  { label: 'معامله موفق', value: '۸,۰۰۰+' },
];

export default function AboutPage() {
  return (
    <div dir="rtl" className="bg-background px-4 py-8 sm:px-6 md:py-10">
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Link href={ROUTES.HOME} className="hover:text-foreground">
              خانه
            </Link>
            <ChevronLeft className="h-3 w-3" />
            <span className="font-semibold text-foreground">درباره ما</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary">
            <Globe className="h-4 w-4" />
            آشنایی با «بازار ضایعات»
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
                {ABOUT_SECTIONS.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="flex min-h-[42px] items-center gap-3 rounded-md border border-transparent px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/8 hover:text-foreground"
                  >
                    {section.title}
                  </a>
                ))}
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
                تیم پشتیبانی «بازار ضایعات» آماده پاسخ‌گویی به سوالات شماست.
              </p>
              <div className="flex flex-col gap-2.5">
                <Button asChild className="h-10 gap-2 text-sm font-semibold">
                  <Link href={'tel:09935166911'}>
                    <Phone className="h-4 w-4" />
                    ۰۹۹۳۵۱۶۶۹۱۱
                  </Link>
                </Button>
                <Button variant="secondary" asChild className="h-10 gap-2 text-sm font-semibold">
                  <Link href={ROUTES.CONTACT}>
                    <FileText className="h-4 w-4" />
                    تماس با ما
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
                    درباره ما
                  </h1>
                </div>
                <p className="text-[14px] leading-7 text-muted-foreground sm:text-[15px] sm:leading-8">
                  «بازار ضایعات» پلتفرم آنلاین خرید و فروش ضایعات و مواد بازیافتی. با ما، معاملات
                  امن و شفاف را تجربه کنید.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="min-h-[84px] rounded-md border border-border bg-background p-4 flex flex-col justify-center gap-1.5"
                    >
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                      <p className="text-xl font-extrabold text-foreground">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {ABOUT_SECTIONS.map((section) => (
              <Card
                key={section.id}
                id={section.id}
                className="mb-6 border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
              >
                <div className="border-b border-border px-5 py-5 md:px-7 md:py-6">
                  <div className="flex items-center gap-3">
                    <div className="h-[26px] w-[6px] rounded-full bg-primary" />
                    <h2 className="text-[18px] font-extrabold leading-[1.6] text-foreground sm:text-[20px] md:text-[22px]">
                      {section.title}
                    </h2>
                  </div>
                </div>
                <div className="px-5 py-5 md:px-7 md:py-7">
                  <div className="text-[14px] leading-[2.05] text-foreground sm:text-[15px] sm:leading-[2.15] [&>p]:mb-3.5 [&>ul]:mt-2.5 [&>ul]:pr-5 [&>ul>li]:mb-2.5 [&>ul>li]:text-muted-foreground">
                    {section.content}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
