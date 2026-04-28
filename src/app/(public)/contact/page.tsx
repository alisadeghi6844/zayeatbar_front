import { ROUTES } from '@/constants';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { Input } from '@/ui/input';
import { Textarea } from '@/ui/textarea';
import { ChevronLeft, Clock, Headphones, List, MapPin, Phone, Send } from 'lucide-react';
import Link from 'next/link';

const CONTACT_INFO = [
  {
    icon: Phone,
    title: 'تماس تلفنی',
    description: 'با پشتیبانی ما در ارتباط باشید',
    value: '۰۹۹۳۵۱۶۶۹۱۱',
    href: 'tel:09935166911',
  },
  {
    icon: Clock,
    title: 'ساعات پاسخگویی',
    description: 'شنبه تا پنجشنبه، ۹ صبح تا ۶ عصر',
    value: null,
    href: null,
  },
  {
    icon: MapPin,
    title: 'آدرس',
    description: 'تهران، پارک فناوری پردیس',
    value: null,
    href: null,
  },
];

const FAQ_LINKS = [
  { title: 'سوالات متداول', href: ROUTES.FAQ },
  { title: 'قوانین و مقررات', href: ROUTES.TERMS },
  { title: 'راهنمای ثبت آگهی امن', href: ROUTES.SECURE_AD_GUIDE },
];

export default function ContactPage() {
  return (
    <div dir="rtl" className="bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Link href={ROUTES.HOME} className="hover:text-foreground">
              خانه
            </Link>
            <ChevronLeft className="h-3 w-3" />
            <span className="font-semibold text-foreground">تماس با ما</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary">
            <Headphones className="h-4 w-4" />
            پاسخگویی به سوالات شما
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[308px_minmax(0,1fr)]">
          <aside className="sticky top-24 flex flex-col gap-4">
            <Card className="border-border p-5 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 text-base font-bold text-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Phone className="h-4 w-4" />
                </div>
                اطلاعات تماس
              </div>
              <div className="flex flex-col gap-4">
                {CONTACT_INFO.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                        {item.value && item.href && (
                          <Link
                            href={item.href}
                            className="text-sm font-bold text-primary hover:underline"
                          >
                            {item.value}
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="border-border p-5 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 text-base font-bold text-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <List className="h-4 w-4" />
                </div>
                پاسخ سریع
              </div>
              <p className="mb-4 text-[13px] leading-relaxed text-muted-foreground">
                قبل از تماس، ممکن است سوال شما در صفحات زیر پاسخ داده شده باشد.
              </p>
              <div className="flex flex-col gap-2">
                {FAQ_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft className="h-3 w-3" />
                    {link.title}
                  </Link>
                ))}
              </div>
            </Card>
          </aside>

          <div className="min-w-0">
            <Card className="mb-5 border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div
                className="rounded-b-ee rounded-t-lg bg-card p-7"
                style={{
                  background:
                    'linear-gradient(180deg, color-mix(in srgb, var(--card) 90%, var(--primary) 10%) 0%, var(--card) 100%)',
                }}
              >
                <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                  <h1 className="text-[36px] font-extrabold leading-[1.4] text-foreground">
                    تماس با ما
                  </h1>
                </div>
                <p className="text-[15px] leading-8 text-muted-foreground">
                  برای ارتباط با تیم پشتیبانی «بازار ضایعات»، از طریق فرم زیر پیام خود را ارسال کنید
                  یا مستقیماً با شماره تلفن ما تماس بگیرید.
                </p>
              </div>
            </Card>

            <Card className="border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="border-b border-border px-7 py-6">
                <div className="flex items-center gap-3">
                  <div className="h-[26px] w-[6px] rounded-full bg-primary" />
                  <h2 className="text-[22px] font-extrabold leading-[1.6] text-foreground">
                    فرم تماس
                  </h2>
                </div>
              </div>
              <div className="p-7">
                <form className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="name" className="text-sm font-medium text-foreground">
                        نام و نام خانوادگی
                      </label>
                      <Input id="name" type="text" placeholder="مثال: علی محمدی" className="h-11" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="phone" className="text-sm font-medium text-foreground">
                        شماره تماس
                      </label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="مثال: ۰۹۱۲۱۲۳۴۵۶۷"
                        className="h-11"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="email" className="text-sm font-medium text-foreground">
                      پست الکترونیکی
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="مثال: example@email.com"
                      className="h-11"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="subject" className="text-sm font-medium text-foreground">
                      موضوع
                    </label>
                    <Input
                      id="subject"
                      type="text"
                      placeholder="موضوع پیام خود را وارد کنید"
                      className="h-11"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="message" className="text-sm font-medium text-foreground">
                      پیام
                    </label>
                    <Textarea
                      id="message"
                      placeholder="پیام خود را بنویسید..."
                      className="min-h-[120px] resize-none"
                    />
                  </div>
                  <Button type="submit" className="h-11 gap-2 self-start px-6">
                    <Send className="h-4 w-4" />
                    ارسال پیام
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
