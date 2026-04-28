'use client';

import { ROUTES } from '@/constants';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import * as Accordion from '@radix-ui/react-accordion';
import {
  ChevronDown,
  ChevronLeft,
  Circle,
  FileText,
  Headphones,
  HelpCircle,
  List,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const FAQ_CATEGORIES = [
  {
    id: 'category-1',
    title: 'ثبت آگهی و حساب کاربری',
    icon: FileText,
    questions: [
      {
        q: 'چگونه می‌توانم در «بازار ضایعات» ثبت‌نام کنم؟',
        a: 'برای ثبت‌نام، روی دکمه «ورود / ثبت‌نام» در بالای صفحه کلیک کنید. می‌توانید از طریق شماره موبایل یا پست الکترونیکی ثبت‌نام کنید. پس از ثبت‌نام، لازم است حساب کاربری خود را تایید و احراز هویت نمایید.',
      },
      {
        q: 'چگونه می‌توانم آگهی ثبت کنم؟',
        a: 'پس از ورود به حساب کاربری، روی دکمه «ثبت آگهی» در منوی بالای صفحه کلیک کنید. نوع آگهی (فروش یا خرید) را انتخاب کرده و فرم مربوطه را با اطلاعات دقیق تکمیل نمایید.',
      },
      {
        q: 'چه نوع ضایعاتی را می‌توانم در سایت عرضه کنم؟',
        a: 'در «بازار ضایعات» می‌توانید انواع ضایعات فلزی (آهن، مس، آلومینیوم، روی و ...)، ضایعات پلاستیک، ضایعات کاغذ و مقوا، ضایعات شیشه‌ای، ضایعات الکترونیکی و سایر مواد بازیافتی را عرضه کنید.',
      },
      {
        q: 'آیا ثبت آگهی هزینه‌ای دارد؟',
        a: 'ثبت آگهی در «بازار ضایعات» برای تمامی کاربران رایگان است. برخی خدمات ویژه مانند آگهی‌های ویژه یا تبلیغات ممکن است هزینه داشته باشند.',
      },
    ],
  },
  {
    id: 'category-2',
    title: 'خرید و فروش',
    icon: Circle,
    questions: [
      {
        q: 'چگونه می‌توانم با فروشنده یا خریدار تماس بگیرم؟',
        a: 'پس از ورود به حساب کاربری، شماره تماس ثبت‌کننده آگهی برای شما نمایش داده می‌شود. همچنین می‌توانید از طریق دکمه «تماس» در صفحه آگهی، مستقیماً با ثبت‌کننده در ارتباط باشید.',
      },
      {
        q: 'آیا می‌توانم قیمت پیشنهادی خود را برای یک آگهی ثبت کنم؟',
        a: 'بله، در آگهی‌های خرید می‌توانید قیمت و شرایط پیشنهادی خود را در قسمت «پیشنهاد قیمت» ثبت نمایید.',
      },
      {
        q: 'پس از توافق با فروشنده، چگونه باید پرداخت کنم؟',
        a: 'پرداخت بین خریدار و فروشنده به صورت مستقیم انجام می‌شود. «بازار ضایعات» واسطه پرداخت نیست. توصیه می‌شود از روش‌های امن پرداخت استفاده کنید.',
      },
      {
        q: 'آیا «بازار ضایعات» اصالت کالا را تضمین می‌کند؟',
        a: 'خیر، «بازار ضایعات» صرفاً یک پلتفرم اطلاع‌رسانی است و مالکیت، کیفیت یا اصالت کالاها را تأیید یا تضمین نمی‌نماید. خریداران باید قبل از خرید، کالا را بررسی نمایند.',
      },
    ],
  },
  {
    id: 'category-3',
    title: 'ایمنی و امنیت',
    icon: ShieldCheck,
    questions: [
      {
        q: 'چگونه می‌توانم از کلاهبرداری جلوگیری کنم؟',
        a: '۱) پیش از واریز هرگونه وجه، حتماً کالا را حضوری ببینید. ۲) از واریز بیعانه خودداری کنید. ۳) مدارک مالکیت و فاکتور خرید را بررسی نمایید. ۴) در صورت امکان، از تراکنش‌های نقدی استفاده کنید.',
      },
      {
        q: 'آیا می‌توانم آگهی مشکوک را گزارش دهم؟',
        a: 'بله، در صورت مشاهده آگهی‌های مشکوک، جعلی یا مغایر با قوانین، لطفاً از طریق دکمه «گزارش» در صفحه آگهی، موضوع را به تیم پشتیبانی اطلاع دهید.',
      },
      {
        q: 'اطلاعات حساب بانکی من امن است؟',
        a: '«بازار ضایعات» اطلاعات حساب بانکی کاربران را ذخیره نمی‌کند. تمامی تراکنش‌های مالی بین خریدار و فروشنده به صورت مستقیم و بدون واسطه پلتفرم انجام می‌شود.',
      },
    ],
  },
  {
    id: 'category-4',
    title: 'سایر سوالات',
    icon: HelpCircle,
    questions: [
      {
        q: 'چگونه می‌توانم پروفایل کاربری خود را ویرایش کنم؟',
        a: 'پس از ورود به حساب کاربری، به قسمت «حساب کاربری» در منوی کاربری بروید. در آنجا می‌توانید اطلاعات شخصی، تصویر پروفایل و تنظیمات حساب خود را تغییر دهید.',
      },
      {
        q: 'چگونه می‌توانم آگهی خود را حذف یا ویرایش کنم؟',
        a: 'در قسمت «آگهی‌های من» در حساب کاربری خود، می‌توانید آگهی‌های فعال خود را مشاهده، ویرایش یا حذف نمایید.',
      },
      {
        q: 'در صورت بروز مشکل با چه کسی تماس بگیرم؟',
        a: 'تیم پشتیبانی «بازار ضایعات» از طریق شماره تلفن ۰۹۹۳۵۱۶۶۹۱۱ در خدمت شماست. همچنین می‌توانید از طریق صفحه «تماس با ما» با پشتیبانی در ارتباط باشید.',
      },
    ],
  },
] as const;

export default function FaqPage() {
  const [openCategories, setOpenCategories] = useState<string[]>([]);

  const handleCategoryToggle = (categoryId: string) => {
    setOpenCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  return (
    <div dir="rtl" className="bg-background px-4 py-10 sm:px-6">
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
            <span className="font-semibold text-foreground">سوالات متداول</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary">
            <HelpCircle className="h-4 w-4" />
            پاسخ سوالات پرتکرار شما
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[308px_minmax(0,1fr)]">
          <aside className="sticky top-24 flex flex-col gap-4">
            <Card className="border-border p-5 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center gap-2.5 text-base font-bold text-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <List className="h-4 w-4" />
                </div>
                فهرست دسته‌بندی‌ها
              </div>
              <nav className="flex flex-col gap-2">
                {FAQ_CATEGORIES.map((category) => {
                  const Icon = category.icon;
                  const isOpen = openCategories.includes(category.id);
                  return (
                    <button
                      type="button"
                      key={category.id}
                      onClick={() => handleCategoryToggle(category.id)}
                      className="flex min-h-[42px] items-center gap-3 rounded-md border border-transparent px-3.5 text-sm font-medium transition-colors hover:bg-primary/8 hover:text-foreground"
                      style={{
                        backgroundColor: isOpen
                          ? 'color-mix(in srgb, var(--primary) 8%, var(--background))'
                          : 'transparent',
                        color: isOpen ? 'var(--foreground)' : 'var(--muted-foreground)',
                        borderColor: isOpen
                          ? 'color-mix(in srgb, var(--primary) 16%, var(--border))'
                          : 'transparent',
                      }}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1 text-right">{category.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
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
                اگر سوال شما در لیست بالا نبود، با تیم پشتیبانی تماس بگیرید.
              </p>
              <div className="flex flex-col gap-2.5">
                <Button asChild className="h-10 gap-2 text-sm font-semibold">
                  <Link href={'tel:09935166911'}>
                    <Phone className="h-4 w-4" />
                    ۰۹۹۳۵۱۶۶۹۱۱
                  </Link>
                </Button>
                <Button variant="secondary" asChild className="h-10 gap-2 text-sm font-semibold">
                  <Link href={ROUTES.TERMS}>
                    <FileText className="h-4 w-4" />
                    قوانین و مقررات
                  </Link>
                </Button>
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
                    سوالات متداول
                  </h1>
                </div>
                <p className="text-[15px] leading-8 text-muted-foreground">
                  در این صفحه، پاسخ سوالات رایج کاربران درباره استفاده از پلتفرم «بازار ضایعات» را
                  مشاهده می‌کنید. برای یافتن سریع‌تر پاسخ، دسته‌بندی مورد نظر را در سمت چپ انتخاب کنید.
                </p>
              </div>
            </Card>

            {FAQ_CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <Card
                  key={category.id}
                  id={category.id}
                  className="mb-6 border-border shadow-[0_4px_12px_rgba(15,23,42,0.04)]"
                >
                  <div className="border-b border-border px-7 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-xl font-extrabold text-foreground">{category.title}</h2>
                    </div>
                  </div>
                  <Accordion.Root
                    type="multiple"
                    className="divide-y divide-border"
                    value={openCategories.filter((id) =>
                      FAQ_CATEGORIES.some((cat) => cat.id === id)
                    )}
                    onValueChange={(values) => setOpenCategories(values)}
                  >
                    {category.questions.map((item) => (
                      <Accordion.Item key={item.q} value={item.q}>
                        <Accordion.Header>
                          <Accordion.Trigger className="flex w-full items-center justify-between gap-3 py-4 text-right text-[15px] font-bold text-foreground hover:text-primary transition-colors">
                            {item.q}
                            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-180" />
                          </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="overflow-hidden text-[14px] leading-[1.9] text-muted-foreground data-[state=open]:animate-[accordion-down_200ms_ease-out] data-[state=closed]:animate-[accordion-up_200ms_ease-out]">
                          <div className="pb-4">{item.a}</div>
                        </Accordion.Content>
                      </Accordion.Item>
                    ))}
                  </Accordion.Root>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
