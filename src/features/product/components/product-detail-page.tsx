'use client';

import { Container } from '@/components/layout';
import { ROUTES } from '@/constants';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { cn } from '@/utils';
import {
  Award,
  Calculator,
  Car,
  CheckCircle2,
  ChevronLeft,
  Clock4,
  FileSearch,
  Hash,
  Headphones,
  PackageCheck,
  Plane,
  PlayCircle,
  ShieldCheck,
  ShoppingCart,
  Undo2,
  Wrench,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';

type ProductDetailPageProps = {
  productId: string;
};

const galleryImages = [
  {
    src: 'https://images.unsplash.com/photo-1600705602070-07e3ea861e60?q=80&w=900&auto=format&fit=crop',
    alt: 'چراغ جلو BMW X5 - تصویر اصلی',
  },
  {
    src: 'https://images.unsplash.com/photo-1621252178659-c2900faec016?q=80&w=900&auto=format&fit=crop',
    alt: 'چراغ جلو BMW X5 - نمای نزدیک',
  },
  {
    src: 'https://images.unsplash.com/photo-1615424755106-f6eb8b163da1?q=80&w=900&auto=format&fit=crop',
    alt: 'چراغ جلو BMW X5 - نمای جانبی',
  },
];

const relatedProducts = [
  {
    id: '2',
    title: 'چراغ جلو سمت چپ LED تطبیقی اصلی BMW X5 G05',
    image:
      'https://images.unsplash.com/photo-1621252178659-c2900faec016?q=80&w=600&auto=format&fit=crop',
    price: '۱۲۰,۰۰۰,۰۰۰ تومان',
  },
  {
    id: '3',
    title: 'سپر جلو کامل M Sport اورجینال BMW X5',
    image:
      'https://images.unsplash.com/photo-1615424755106-f6eb8b163da1?q=80&w=600&auto=format&fit=crop',
    price: '۶۵,۰۰۰,۰۰۰ تومان',
  },
  {
    id: '4',
    title: 'جلو پنجره مشکی براق (Kidney Grille) BMW X5',
    image:
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=600&auto=format&fit=crop',
    price: '۲۲,۰۰۰,۰۰۰ تومان',
  },
  {
    id: '5',
    title: 'ماژول کنترل چراغ اصلی BMW X5 G05',
    image:
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=600&auto=format&fit=crop',
    price: '۳۱,۰۰۰,۰۰۰ تومان',
  },
];

const tabs = ['توضیحات قطعه', 'مشخصات فنی', 'خودروهای سازگار', 'نظرات و پرسش‌ها'] as const;

export function ProductDetailPage({ productId }: ProductDetailPageProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('توضیحات قطعه');

  const currentImage = useMemo(() => galleryImages[activeImage] ?? galleryImages[0], [activeImage]);

  return (
    <div dir="rtl" className="min-h-screen bg-background">
      <Container size="xl" className="py-6 sm:py-8 lg:py-10">
        <nav aria-label="breadcrumb" className="mb-6 sm:mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <li>
              <Link href={ROUTES.HOME} className="hover:text-foreground">
                خانه
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronLeft className="h-4 w-4" />
            </li>
            <li>
              <Link href={ROUTES.PRODUCTS} className="hover:text-foreground">
                قطعات وارداتی
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronLeft className="h-4 w-4" />
            </li>
            <li className="text-foreground font-medium">BMW X5 - {productId}</li>
          </ol>
        </nav>

        <section className="grid grid-cols-1 xl:grid-cols-[500px_1fr] gap-6 lg:gap-10 mb-12 lg:mb-16">
          <div className="space-y-4">
            <Card className="relative overflow-hidden rounded-2xl border p-6 sm:p-8 h-[360px] sm:h-[430px] lg:h-[480px]">
              <Image
                src={currentImage.src}
                alt={currentImage.alt}
                fill
                className="object-contain p-6 sm:p-8"
                sizes="(max-width: 1280px) 100vw, 500px"
                priority
              />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <Badge variant="primary" className="font-bold">
                  <Plane className="h-3 w-3 ml-1" />
                  تامین خارجی (دبی)
                </Badge>
                <Badge variant="danger" className="font-bold">
                  موجودی محدود
                </Badge>
              </div>
            </Card>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {galleryImages.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    'relative h-20 sm:h-24 rounded-xl border bg-card p-2 sm:p-3 transition',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                    activeImage === index
                      ? 'border-primary ring-2 ring-primary/20 opacity-100'
                      : 'opacity-65 hover:opacity-100'
                  )}
                  aria-label={`نمایش تصویر ${index + 1}`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-contain p-2"
                    sizes="120px"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              className="w-full h-20 sm:h-24 rounded-xl border bg-muted/70 flex items-center justify-center gap-2 text-sm font-bold text-primary hover:bg-muted"
            >
              <PlayCircle className="h-5 w-5" />
              ویدیو محصول
            </button>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-[1.8] text-foreground mb-5">
              چراغ جلو سمت راست لیزری اورجینال BMW X5 G05 (مدل ۲۰۱۹ تا ۲۰۲۳)
            </h1>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-muted-foreground pb-5 mb-6 border-b">
              <div className="inline-flex items-center gap-2">
                <Hash className="h-4 w-4" />
                شماره فنی: <strong className="text-foreground">63118496154</strong>
              </div>
              <div className="inline-flex items-center gap-2">
                <Award className="h-4 w-4" />
                برند: <strong className="text-foreground">BMW (Genuine OEM)</strong>
              </div>
              <div className="inline-flex items-center gap-2">
                <PackageCheck className="h-4 w-4" />
                وضعیت: <strong className="text-foreground">نو (آکبند)</strong>
              </div>
            </div>

            <div className="mb-6 p-4 sm:p-5 rounded-2xl border border-green-500/20 bg-green-500/5 flex flex-col sm:flex-row gap-4 sm:items-start">
              <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7 text-green-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h2 className="text-base font-bold text-green-700">
                  سازگاری کامل با خودروی شما تایید شد
                </h2>
                <p className="text-sm mt-1 text-foreground">
                  این قطعه به صورت ۱۰۰٪ با <strong>BMW X5 xDrive40i 2021</strong> همخوانی دارد.
                </p>
              </div>
              <Button variant="ghost" size="sm" className="self-start">
                <Car className="h-4 w-4" />
                تغییر خودرو
              </Button>
            </div>

            <Card className="rounded-2xl p-5 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] mb-5">
              <h2 className="text-sm sm:text-[15px] font-bold mb-5 inline-flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                شفافیت قیمت (محاسبه نهایی تا درب منزل)
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>قیمت پایه قطعه (ارزی)</span>
                  <span>۱۵۰,۰۰۰,۰۰۰ تومان</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>هزینه گمرک و ترخیص</span>
                  <span>۲۰,۰۰۰,۰۰۰ تومان</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>هزینه حمل هوایی (دبی به تهران)</span>
                  <span>۱۵,۰۰۰,۰۰۰ تومان</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex items-center justify-between text-primary text-xl sm:text-2xl font-extrabold">
                  <span>مجموع قابل پرداخت</span>
                  <span>۱۸۵,۰۰۰,۰۰۰ تومان</span>
                </div>
              </div>
            </Card>

            <div className="mb-6 rounded-xl border border-amber-500/50 border-dashed bg-muted/60 p-4 inline-flex items-center gap-3 text-sm">
              <Clock4 className="h-5 w-5 text-amber-600" />
              <span>
                زمان تقریبی تحویل در تهران: <strong>۱۴ روز کاری</strong> (تامین مستقیم از انبار دبی)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <Button size="xl" className="h-14 text-base">
                <ShoppingCart className="h-5 w-5" />
                افزودن به سبد خرید
              </Button>
              <Button variant="secondary" size="xl" className="h-14 text-base">
                <Wrench className="h-5 w-5" />
                درخواست نصب در محل
              </Button>
            </div>

            <div className="border-t pt-5 flex flex-wrap items-center gap-5 sm:gap-8 text-sm font-semibold">
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                تضمین اصالت کالا
              </div>
              <div className="inline-flex items-center gap-2">
                <Undo2 className="h-5 w-5 text-primary" />۷ روز ضمانت بازگشت
              </div>
              <div className="inline-flex items-center gap-2">
                <Headphones className="h-5 w-5 text-primary" />
                پشتیبانی تخصصی
              </div>
            </div>
          </div>
        </section>

        <Card className="rounded-2xl overflow-hidden mb-12 lg:mb-16">
          <div className="flex items-center overflow-x-auto border-b bg-muted/40">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'min-w-fit whitespace-nowrap px-5 sm:px-9 py-4 sm:py-6 text-sm sm:text-base font-bold border-b-[3px] transition',
                  activeTab === tab
                    ? 'text-primary border-primary bg-card'
                    : 'text-muted-foreground border-transparent'
                )}
                aria-pressed={activeTab === tab}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-8 lg:p-12 leading-8 text-foreground">
            <h3 className="text-xl font-extrabold mb-5">چراغ جلو لیزری اورجینال BMW X5 (G05)</h3>
            <p>
              این چراغ جلو با تکنولوژی Laserlight بی‌ام‌و، بالاترین سطح ایمنی و روشنایی را در رانندگی
              شب فراهم می‌کند. قطعه کاملاً اورجینال و ساخت آلمان بوده و مستقیم از شبکه تامین‌کنندگان
              رسمی BMW در امارات خریداری و وارد می‌شود.
            </p>
            <p className="mt-4">
              تکنولوژی لیزری BMW برد روشنایی را تا ۵۰۰ متر افزایش می‌دهد و دارای سیستم تطبیقی هوشمند
              (Adaptive) جهت جلوگیری از خیرگی رانندگان مقابل است.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
              <div className="flex gap-4 pb-4 border-b">
                <span className="w-36 text-muted-foreground shrink-0">تکنولوژی روشنایی</span>
                <span className="font-semibold">Laserlight / LED Adaptive</span>
              </div>
              <div className="flex gap-4 pb-4 border-b">
                <span className="w-36 text-muted-foreground shrink-0">موقعیت نصب</span>
                <span className="font-semibold">جلو - سمت راست (شاگرد)</span>
              </div>
              <div className="flex gap-4 pb-4 border-b">
                <span className="w-36 text-muted-foreground shrink-0">کشور سازنده</span>
                <span className="font-semibold">آلمان (Germany)</span>
              </div>
              <div className="flex gap-4 pb-4 border-b">
                <span className="w-36 text-muted-foreground shrink-0">وزن قطعه</span>
                <span className="font-semibold">۶.۵ کیلوگرم</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl p-6 sm:p-8 lg:p-10 mb-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-start sm:items-center gap-4 sm:gap-6">
            <div className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full bg-primary/10 text-primary inline-flex items-center justify-center shrink-0">
              <FileSearch className="h-7 w-7 sm:h-8 sm:w-8" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold">
                این قطعه مناسب خودروی شما نیست؟
              </h3>
              <p className="text-sm sm:text-[15px] text-muted-foreground mt-2">
                فرم درخواست تخصصی را پر کنید تا کارشناسان ما قطعه دقیق مورد نیازتان را استعلام
                بگیرند.
              </p>
            </div>
          </div>
          <Button size="xl" className="h-14 px-10 w-full sm:w-auto">
            ثبت درخواست تامین قطعه
          </Button>
        </Card>

        <section aria-label="محصولات مرتبط">
          <h2 className="text-xl font-extrabold mb-4">محصولات مرتبط</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
            {relatedProducts.map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition"
              >
                <div className="relative h-[180px] bg-muted p-4">
                  <Image src={item.image} alt={item.title} fill className="object-contain p-3" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-sm leading-6 line-clamp-2 min-h-12">
                    {item.title}
                  </h3>
                  <div className="text-primary text-base font-extrabold mt-3">{item.price}</div>
                  <Button variant="outline" asChild className="w-full mt-4">
                    <Link href={ROUTES.PRODUCT_DETAIL(item.id)}>مشاهده</Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
