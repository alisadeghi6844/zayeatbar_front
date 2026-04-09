import { Container } from '@/components/layout';
import {
  type FeaturedProduct,
  FeaturedProductsSection,
  HeroSection,
  LandingContainer,
  QuickActions,
  RequestPartSection,
  SpecializationSection,
} from '@/features/home/components/landing';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { cn } from '@/utils';
import {
  Bot,
  Building2,
  Clock,
  CreditCard,
  Globe,
  Headphones,
  Plane,
  Receipt,
  ShieldCheck,
  Tag,
  Wrench,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const HERO_IMAGE = '/images/Luxury Cars.png';

const SERVICE_IMAGE =
  'https://images.unsplash.com/photo-1625047509168-a7026f36de04?q=80&w=1000&auto=format&fit=crop';

const SPEC_LUXURY_IMAGE =
  'https://images.unsplash.com/photo-1549314489-3d07e8412030?q=80&w=800&auto=format&fit=crop';
const SPEC_MODERN_IMAGE =
  'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800&auto=format&fit=crop';
const SPEC_CLASSIC_IMAGE =
  'https://images.unsplash.com/photo-1532974297617-c0f05fe48bff?q=80&w=800&auto=format&fit=crop';
const SPEC_OFFROAD_IMAGE =
  'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800&auto=format&fit=crop';

const PRODUCT_1_IMAGE =
  'https://images.unsplash.com/photo-1600705602070-07e3ea861e60?q=80&w=600&auto=format&fit=crop';
const PRODUCT_2_IMAGE =
  'https://images.unsplash.com/photo-1621252178659-c2900faec016?q=80&w=600&auto=format&fit=crop';
const PRODUCT_3_IMAGE =
  'https://images.unsplash.com/photo-1615424755106-f6eb8b163da1?q=80&w=600&auto=format&fit=crop';
const PRODUCT_4_IMAGE =
  'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=600&auto=format&fit=crop';

const featuredProducts: FeaturedProduct[] = [
  {
    id: 'p1',
    title: 'چراغ جلو اورجینال مرسدس بنز S-Class W223 (سیستم Digital Light)',
    imageSrc: PRODUCT_1_IMAGE,
    badges: [
      { label: '🔥 بسیار کمیاب', tone: 'danger' },
      { label: 'تامین از آلمان', tone: 'primary' },
    ],
    delivery: 'تحویل: ۱۴ روز کاری',
    original: true,
    priceLabel: 'قیمت نهایی با گمرک',
    priceValue: '۱۸۵,۰۰۰,۰۰۰ تومان',
  },
  {
    id: 'p2',
    title: 'کیت ترمز برمبو (Brembo) مناسب برای BMW M5 Competition',
    imageSrc: PRODUCT_2_IMAGE,
    badges: [{ label: 'موجود در انبار', tone: 'secondary' }],
    delivery: 'تحویل: فوری (تهران)',
    priceLabel: 'قیمت نهایی',
    priceValue: '۲۴۰,۰۰۰,۰۰۰ تومان',
  },
  {
    id: 'p3',
    title: 'کمک فنر بادی (Air Suspension) پورشه کاین مدل ۲۰۱۹',
    imageSrc: PRODUCT_3_IMAGE,
    badges: [{ label: 'تامین از امارات', tone: 'primary' }],
    delivery: 'تحویل: ۷ روز کاری',
    priceLabel: 'قیمت نهایی با گمرک',
    priceValue: '۸۵,۰۰۰,۰۰۰ تومان',
  },
  {
    id: 'p4',
    title: 'گیربکس کامل فورد موستانگ کلاسیک ۱۹۶۹ (V8)',
    imageSrc: PRODUCT_4_IMAGE,
    badges: [
      { label: '🔥 بسیار کمیاب', tone: 'danger' },
      { label: 'تامین از آمریکا', tone: 'primary' },
    ],
    delivery: 'تحویل: ۳۰ روز کاری',
    priceLabel: 'قیمت نهایی با گمرک',
    priceValue: '۴۲۰,۰۰۰,۰۰۰ تومان',
  },
];

export function EliteLanding() {
  return (
    <div dir="rtl" className="min-h-screen">
      <LandingContainer>
        <HeroSection imageSrc={HERO_IMAGE} />
      </LandingContainer>

      <LandingContainer className="relative -mt-16 z-10">
        <QuickActions />
      </LandingContainer>

      <LandingContainer>
        <SpecializationSection
          items={[
            { title: 'خودروهای لوکس', imageSrc: SPEC_LUXURY_IMAGE },
            { title: 'مدرن خارجی', imageSrc: SPEC_MODERN_IMAGE },
            { title: 'خودروهای کلاسیک', imageSrc: SPEC_CLASSIC_IMAGE },
            { title: 'آفرود و شاسی‌بلند', imageSrc: SPEC_OFFROAD_IMAGE },
          ]}
        />
      </LandingContainer>

      <FeaturedProductsSection products={featuredProducts} />

      <LandingContainer>
        <RequestPartSection />
      </LandingContainer>

      <section id="service" className="bg-white py-16 lg:py-[4.5rem]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">
                خدمت جدید الیت‌پارت
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-right">
                خدمات خودرو و نصب قطعه در محل شما
              </h2>
              <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-8">
                دیگر نیازی به مراجعه به تعمیرگاه نیست. متخصصین حرفه‌ای ما با تجهیزات کامل، قطعات
                خریداری شده را در پارکینگ منزل شما نصب می‌کنند.
              </p>

              <div className="mt-10 space-y-8">
                {[
                  {
                    icon: <Wrench className="h-8 w-8" aria-hidden="true" />,
                    title: 'نصب دقیق قطعات',
                    desc: 'نصب توسط تکنسین‌های آموزش‌دیده و متخصص همان برند خودرو.',
                  },
                  {
                    icon: <Clock className="h-8 w-8" aria-hidden="true" />,
                    title: 'صرفه‌جویی در زمان',
                    desc: 'بدون نیاز به ماندن در ترافیک و صرف وقت در تعمیرگاه‌ها.',
                  },
                  {
                    icon: <ShieldCheck className="h-8 w-8" aria-hidden="true" />,
                    title: 'گارانتی خدمات',
                    desc: 'تمامی خدمات نصب دارای گارانتی بی‌قید و شرط عملکرد هستند.',
                  },
                ].map((i) => (
                  <div key={i.title} className="flex gap-6">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-input text-secondary">
                      {i.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{i.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground leading-7">{i.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button variant="secondary" className="mt-10 h-12 px-8 text-base rounded-xl">
                درخواست سرویس در محل
              </Button>
            </div>

            <div className="relative h-[360px] sm:h-[500px] overflow-hidden rounded-3xl">
              <Image
                src={SERVICE_IMAGE}
                alt="Mechanic at home"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 lg:py-[4.5rem]">
        <Container>
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold">قیمت نهایی چگونه محاسبه می‌شود؟</h2>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
              شفافیت کامل در هزینه‌ها، بدون هیچ هزینه پنهان در زمان تحویل
            </p>
          </div>

          <div className="mt-12 mx-auto max-w-5xl rounded-3xl border border-border bg-card p-8 sm:p-12 lg:p-16">
            <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-0">
              <div className="hidden lg:block absolute top-10 left-24 right-24 border-t border-dashed border-border" />

              {[
                {
                  icon: <Tag className="h-8 w-8" aria-hidden="true" />,
                  title: 'قیمت ارزی قطعه',
                  val: '۱,۲۰۰ درهم',
                },
                {
                  icon: <Plane className="h-8 w-8" aria-hidden="true" />,
                  title: 'هزینه حمل هوایی',
                  val: '۳۵۰ درهم',
                },
                {
                  icon: <Building2 className="h-8 w-8" aria-hidden="true" />,
                  title: 'عوارض گمرکی',
                  val: '۲۵٪ ارزش',
                },
                {
                  icon: <Receipt className="h-8 w-8 text-primary" aria-hidden="true" />,
                  title: 'قیمت تمام شده ریالی',
                },
              ].map((s, idx) => (
                <div
                  key={s.title}
                  className="relative z-10 flex flex-col items-center text-center gap-4 bg-card px-4"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-input border-4 border-card">
                    {s.icon}
                  </div>
                  <div className={cn('text-base font-bold', idx === 3 && 'text-primary')}>
                    {s.title}
                  </div>
                  {s.val && <div className="text-xl font-extrabold text-primary">{s.val}</div>}
                </div>
              ))}

              <div className="hidden lg:flex absolute top-10 inset-x-0 items-center justify-center gap-[22%] text-2xl font-bold text-muted-foreground pointer-events-none">
                <span>+</span>
                <span>+</span>
                <span>=</span>
              </div>
            </div>

            <div className="mt-12 rounded-2xl bg-primary text-primary-foreground p-8 text-center">
              <h3 className="text-lg font-bold">
                قیمتی که شما در سایت یا پیش‌فاکتور می‌بینید نهایی است
              </h3>
              <p className="mt-3 text-sm text-white/80">
                هیچ هزینه اضافه‌ای در زمان تحویل درب منزل دریافت نخواهد شد.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-card border-y border-border py-12">
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <ShieldCheck className="h-7 w-7" aria-hidden="true" />,
                title: 'تضمین اصالت کالا',
                desc: 'بازگشت وجه در صورت غیراصل بودن',
              },
              {
                icon: <Globe className="h-7 w-7" aria-hidden="true" />,
                title: 'تامین از منابع معتبر',
                desc: 'نمایندگی‌های رسمی امارات و اروپا',
              },
              {
                icon: <Headphones className="h-7 w-7" aria-hidden="true" />,
                title: 'پشتیبانی واقعی',
                desc: 'پیگیری لحظه‌ای وضعیت سفارش',
              },
              {
                icon: <CreditCard className="h-7 w-7" aria-hidden="true" />,
                title: 'پرداخت امن',
                desc: 'امکان پرداخت چند مرحله‌ای',
              },
            ].map((t) => (
              <div key={t.title} className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                  {t.icon}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{t.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 lg:py-[4.5rem]">
        <Container>
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold">روند کار بسیار ساده است</h2>
          </div>

          <div className="mt-12 relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            <div className="hidden md:block absolute top-8 left-[20%] right-[20%] h-0.5 bg-border" />
            {[
              {
                n: '۱',
                title: 'جستجو یا ثبت درخواست',
                desc: 'قطعه را در سایت پیدا کنید یا از طریق فرم، درخواست خود را ثبت کنید.',
              },
              {
                n: '۲',
                title: 'تامین از خارج کشور',
                desc: 'پس از تایید پیش‌فاکتور، قطعه از نمایندگی‌های معتبر خریداری می‌شود.',
              },
              {
                n: '۳',
                title: 'تحویل درب منزل',
                desc: 'پس از ترخیص گمرکی، قطعه در سریع‌ترین زمان درب منزل شما تحویل می‌شود.',
              },
            ].map((s) => (
              <div key={s.n} className="text-center flex flex-col items-center">
                <div className="z-10 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-extrabold mb-6">
                  {s.n}
                </div>
                <h3 className="text-xl font-bold">{s.title}</h3>
                <p className="mt-4 text-sm text-muted-foreground max-w-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 lg:py-[4.5rem]">
        <Container>
          <div className="rounded-3xl bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] p-10 sm:p-14 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                اسم قطعه رو نمی‌دونی؟ مشکلی نیست!
              </h2>
              <p className="mt-4 text-base sm:text-lg text-white/70 max-w-2xl leading-8">
                یک عکس از قطعه خراب یا جای خالی آن آپلود کن، هوش مصنوعی ما شماره فنی و نام دقیق آن
                را پیدا می‌کند.
              </p>
              <Button className="mt-6 rounded-xl h-12 px-6 gap-2">
                <Bot className="h-5 w-5" aria-hidden="true" />
                با هوش مصنوعی جستجو کن
              </Button>
            </div>

            <div className="relative flex h-[120px] w-[120px] items-center justify-center rounded-full bg-primary/20">
              <div className="absolute -inset-5 rounded-full border border-primary/30" />
              <Bot className="h-16 w-16 text-primary" aria-hidden="true" />
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
