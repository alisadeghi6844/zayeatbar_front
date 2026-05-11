import { ROUTES } from '@/constants';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import {
  AlertTriangle,
  ChevronLeft,
  FileText,
  Headphones,
  List,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';

const TABLE_OF_CONTENTS = [
  { id: 'section-1', title: 'مقدمه و تعاریف', index: '۱' },
  { id: 'section-2', title: 'شرایط عضویت و حساب کاربری', index: '۲' },
  { id: 'section-3', title: 'قوانین ثبت آگهی و درخواست', index: '۳' },
  { id: 'section-4', title: 'مقررات مزایده‌ها و مناقصات', index: '۴' },
  { id: 'section-5', title: 'حریم خصوصی و امنیت اطلاعات', index: '۵' },
  { id: 'section-6', title: 'رفع مسئولیت', index: '۶' },
] as const;

const TERMS_SECTIONS = [
  {
    id: 'section-1',
    title: 'مقدمه و تعاریف',
    content: (
      <>
        <p>
          به پلتفرم آنلاین «بازار ضایعات» خوش آمدید. این قوانین و مقررات (hereinafter «قوانین») به
          عنوان یک توافقنامه الزام‌آور بین کاربران و «بازار ضایعات» (hereinafter «پلتفرم») عمل می‌کند.
          استفاده از هرگونه خدمات ارائه‌شده توسط پلتفرم به معنای پذیرش کامل و بدون قید و شرط تمامی
          بندهای مندرج در این سند است.
        </p>
        <p>در این قوانین، اصطلاحات زیر به شرح ذیل تعریف می‌شوند:</p>
        <ul>
          <li>
            <strong>کاربر:</strong> هر شخص حقیقی یا حقوقی که از طریق ثبت‌نام در پلتفرم، به هر نحو از
            خدمات آن استفاده می‌کند.
          </li>
          <li>
            <strong>آگهی:</strong> هرگونه اطلاع‌رسانی تجاری شامل عرضه کالا، ارائه خدمات، یا درخواست
            خرید کالا و خدمات که توسط کاربران در پلتفرم ثبت می‌شود.
          </li>
          <li>
            <strong>ضایعات:</strong> مواد بازیافتی شامل فلزات، پلاستیک، کاغذ، شیشه و سایر مواد قابل
            بازیافت.
          </li>
          <li>
            <strong>معامله:</strong> فرآیند خرید و فروش کالا یا خدمات بین کاربران از طریق پلتفرم.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'section-2',
    title: 'شرایط عضویت و حساب کاربری',
    content: (
      <>
        <p>
          برای استفاده از خدمات پلتفرم، کاربران می‌بایست مراحل ثبت‌نام و احراز هویت را تکمیل نمایند.
          ثبت‌نام در پلتفرم مختص اشخاص حقیقی بالای ۱۸ سال تمام شمسی یا اشخاص حقوقی دارای شخصیت حقوقی
          معتبر است.
        </p>
        <p>
          هر کاربر مجاز به ایجاد تنها یک حساب کاربری است. ایجاد حساب‌های موازی یا جعل هویت موجب مسدود
          شدن حساب و عدم دسترسی به خدمات خواهد شد. مسئولیت تمامی فعالیت‌هایی که از طریق حساب کاربری
          انجام می‌شود بر عهده صاحب حساب است.
        </p>
        <p>
          اطلاعات هویتی ارائه‌شده توسط کاربران باید صحیح، کامل و به‌روز باشد. پلتفرم حق دارد در هر
          زمان نسبت به احراز هویت مجدد کاربران اقدام نماید.
        </p>
      </>
    ),
  },
  {
    id: 'section-3',
    title: 'قوانین ثبت آگهی',
    content: (
      <>
        <p>
          کلیه آگهی‌ها و درخواست‌های ثبت‌شده در پلتفرم باید مطابق با قوانین جمهوری اسلامی ایران و
          مقررات تجارت الکترونیک باشند. ثبت آگهی‌های مغایر با موازین قانونی، از جمله کالاهای ممنوعه
          یا خدمات غیرمجاز، ممنوع است.
        </p>
        <p>
          آگهی‌ها باید شامل اطلاعات دقیق و صحیح درباره نوع، مقدار، قیمت و شرایط کالا یا خدمات باشند.
          درج اطلاعات گمراه‌کننده، جعلی یا مغایر با واقعیت موجب حذف آگهی و اعمال محدودیت‌های حساب
          کاربری خواهد شد.
        </p>
        <p>
          ثبت‌کننده آگهی موظف است کالا یا خدمات عرضه‌شده را به شرحی که در آگهی ذکر شده، ارائه دهد.
          هرگونه تغییر در شرایط آگهی باید قبل از توافق نهایی به اطلاع خریدار برسد.
        </p>
      </>
    ),
  },
  {
    id: 'section-4',
    title: 'قوانین خرید و فروش',
    content: (
      <>
        <p>
          خریداران و فروشندگان باید قبل از انجام هرگونه معامله، اصالت و کیفیت کالا را بررسی نمایند.
          پلتفرم صرفاً به عنوان واسطه اطلاع‌رسانی بین خریداران و فروشندگان عمل می‌کند.
        </p>
        <p>
          توافق بر سر قیمت، شرایط تحویل و پرداخت بین طرفین معامله انجام می‌شود. پلتفرم هیچ مسئولیتی
          در قبال خسارات ناشی از عدم توافق مناسب یا عدم رعایت احتیاط لازم توسط کاربران نخواهد داشت.
        </p>
        <p>
          در صورت بروز اختلاف بین کاربران، پلتفرم تلاش خواهد کرد از طریق میانجی‌گری مشکل را حل نماید،
          اما مسئولیت نهایی حل اختلاف بر عهده طرفین خواهد بود.
        </p>
      </>
    ),
  },
  {
    id: 'section-5',
    title: 'حریم خصوصی و امنیت اطلاعات',
    content: (
      <>
        <p>
          پلتفرم «بازار ضایعات» متعهد به حفاظت از حریم خصوصی کاربران و امنیت اطلاعات شخصی آن‌هاست.
          اطلاعات جمع‌آوری‌شده شامل نام، نشانی پست الکترونیکی، شماره تماس، نشانی IP و سوابق استفاده از
          خدمات است.
        </p>
        <p>
          پلتفرم اطلاعات شخصی کاربران را بدون رضایت صریح آن‌ها در اختیار اشخاص ثالث قرار نخواهد داد،
          مگر در مواردی که قانون ایجاب نماید. استفاده از کوکی‌ها و فناوری‌های مشابه برای بهبود تجربه
          کاربری و تحلیل ترافیک سایت مجاز است.
        </p>
        <p>
          کاربران مسئول حفاظت از اطلاعات حساب کاربری خود، از جمله رمز عبور، هستند. پلتفرم هیچ
          مسئولیتی در قبال دسترسی غیرمجاز به حساب کاربری ناشی از سهل‌انگاری کاربر نخواهد داشت.
        </p>
      </>
    ),
  },
  {
    id: 'section-6',
    title: 'رفع مسئولیت',
    content: (
      <>
        <p>
          پلتفرم «بازار ضایعات» صرفاً به عنوان یک واسطه اطلاع‌رسانی بین فروشندگان و خریداران عمل می‌کند
          و مالکیت، کیفیت، اصالت یا سلامت کالاها و خدمات عرضه‌شده در آگهی‌ها را تأیید یا تضمین
          نمی‌نماید.
        </p>
        <p>
          کاربران باید قبل از انجام هرگونه معامله، اصالت و کیفیت کالا را از طریق بررسی‌های لازم تأیید
          نمایند. پلتفرم هیچ‌گونه مسئولیتی در قبال خسارات ناشی از عدم رعایت احتیاط لازم توسط کاربران
          نخواهد داشت.
        </p>
        <p>
          پلتفرم حق دارد در هر زمان و بدون اطلاع قبلی نسبت به تغییر، تعلیق یا توقف خدمات اقدام
          نماید.
        </p>
      </>
    ),
  },
] as const;

export default function TermsPage() {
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
            <span className="font-semibold text-foreground">قوانین و مقررات</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary">
            <ShieldCheck className="h-4 w-4" />
            سند رسمی استفاده از خدمات پلتفرم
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
                {TABLE_OF_CONTENTS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="flex min-h-[42px] items-center justify-between gap-3 rounded-md border border-transparent px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/8 hover:text-foreground"
                  >
                    <span>{item.title}</span>
                    <span className="font-bold text-primary">{item.index}</span>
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
                اگر درباره قوانین انتشار آگهی، احراز هویت یا روند بررسی سوالی دارید، تیم پشتیبانی
                آماده پاسخ‌گویی است.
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
                    قوانین و مقررات
                  </h1>
                </div>
                <p className="text-[14px] leading-7 text-muted-foreground sm:text-[15px] sm:leading-8">
                  این سند شامل تمامی قوانین، شرایط و مقررات حاکم بر استفاده از خدمات پلتفرم «بازار
                  ضایعات» است. لطفاً پیش از استفاده از خدمات، این قوانین را به‌دقت مطالعه فرمایید.
                </p>
              </div>
            </Card>

            {TERMS_SECTIONS.map((section) => (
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
                  <div className="mt-5 flex min-h-[52px] items-center gap-2.5 rounded-md bg-warning/10 px-4 text-sm font-medium">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
                    <span className="text-foreground">
                      در صورت هرگونه ابهام یا اختلاف در تفسیر، توضیحات پشتیبانی پلتفرم معیار نهایی
                      خواهد بود.
                    </span>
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
