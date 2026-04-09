'use client';

import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { Input } from '@/ui/input';
import { cn } from '@/utils';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  CircleOff,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { PartRequestForm } from './part-request-form';
import { SharedProductCard, type SharedProductCardItem } from './shared-product-card';

const products: SharedProductCardItem[] = [
  {
    id: '1',
    title: 'چراغ جلو سمت راست لیزری اورجینال BMW X5 G05 (2019-2023)',
    imageSrc:
      'https://images.unsplash.com/photo-1600705602070-07e3ea861e60?q=80&w=600&auto=format&fit=crop',
    priceValue: '۱۸۵,۰۰۰,۰۰۰ تومان',
    priceLabel: 'قیمت نهایی تا درب منزل',
    partNo: '63118496154',
    compatible: 'BMW X5 M50i, xDrive40i',
    delivery: '۱۴ روز کاری (ارسال از دبی)',
    deliveryTone: 'warning',
    badges: [
      { label: 'تامین خارجی', tone: 'primary' },
      { label: 'کمیاب', tone: 'danger' },
    ],
  },
  {
    id: '2',
    title: 'چراغ جلو سمت چپ LED تطبیقی اصلی BMW X5 G05',
    imageSrc:
      'https://images.unsplash.com/photo-1621252178659-c2900faec016?q=80&w=600&auto=format&fit=crop',
    priceValue: '۱۲۰,۰۰۰,۰۰۰ تومان',
    priceLabel: 'قیمت نهایی',
    partNo: '63118496153',
    compatible: 'تمامی تریم‌های 2019-2023',
    delivery: 'فوری (تهران)',
    deliveryTone: 'success',
    badges: [{ label: 'موجود در انبار', tone: 'success' }],
  },
];

const suggestions = [
  {
    id: 's1',
    title: 'سپر جلو کامل M Sport اورجینال BMW X5',
    image:
      'https://images.unsplash.com/photo-1615424755106-f6eb8b163da1?q=80&w=600&auto=format&fit=crop',
    price: '۶۵,۰۰۰,۰۰۰ تومان',
    priceLabel: 'قیمت نهایی',
    badge: { label: 'موجود در انبار', tone: 'success' as const },
  },
  {
    id: 's2',
    title: 'جلو پنجره (Kidney Grille) مشکی براق BMW X5',
    image:
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=600&auto=format&fit=crop',
    price: '۲۲,۰۰۰,۰۰۰ تومان',
    priceLabel: 'قیمت نهایی تا درب منزل',
    badge: { label: 'تامین خارجی', tone: 'primary' as const },
  },
];

function toneClasses(tone: 'primary' | 'danger' | 'success') {
  return {
    primary: 'bg-primary/10 text-primary',
    danger: 'bg-destructive/10 text-destructive',
    success: 'bg-green-500/10 text-green-600',
  }[tone];
}

function FilterCheckbox({
  active,
  label,
  count,
}: {
  active?: boolean;
  label: string;
  count?: string;
}) {
  return (
    <button type="button" className="w-full flex items-center gap-2 text-right">
      <span
        className={cn(
          'h-5 w-5 rounded-md border flex items-center justify-center bg-background',
          active && 'bg-primary border-primary text-white'
        )}
      >
        {active && <Check className="h-3.5 w-3.5" />}
      </span>
      <span className="flex-1 text-sm">{label}</span>
      {count && <span className="text-xs text-muted-foreground">{count}</span>}
    </button>
  );
}

export function ProductsDiscoveryPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-background">
      <div className="bg-card py-6 border-b shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-[800px] mx-auto flex items-center gap-4">
            <div className="flex-1 h-14 rounded-2xl border bg-background flex items-center px-5 gap-3 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <Search className="h-6 w-6 text-muted-foreground" />
              <Input
                defaultValue="چراغ جلو BMW X5"
                className="h-full border-0 bg-transparent px-0 text-base focus-visible:ring-0"
                placeholder="نام قطعه، مدل خودرو یا VIN را وارد کنید..."
              />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <Button className="h-14 px-8 rounded-2xl text-base">جستجو</Button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 pb-20">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="w-full lg:w-[280px] lg:shrink-0">
            <Card className="p-6 space-y-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b pb-4">
                <h2 className="font-extrabold text-lg inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4.5 w-4.5" /> فیلترها
                </h2>
                <button type="button" className="text-destructive text-xs font-semibold">
                  حذف همه
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-[15px]">برند خودرو</h3>
                <FilterCheckbox active label="BMW" count="(۱۲۴)" />
                <FilterCheckbox label="Mercedes-Benz" count="(۸۹)" />
                <FilterCheckbox label="Porsche" count="(۴۵)" />
                <FilterCheckbox label="Audi" count="(۳۲)" />
              </div>

              <div className="h-px bg-border" />

              <div className="space-y-3">
                <h3 className="font-bold text-[15px]">وضعیت تامین</h3>
                <FilterCheckbox active label="موجود در تهران (تحویل فوری)" />
                <FilterCheckbox active label="تامین از امارات (۷-۱۴ روز)" />
                <FilterCheckbox label="تامین از اروپا (۳۰+ روز)" />
              </div>

              <div className="h-px bg-border" />

              <div className="space-y-3">
                <h3 className="font-bold text-[15px]">بازه قیمت (تومان)</h3>
                <div className="flex items-center gap-2">
                  <Input className="h-10 text-center text-xs" placeholder="از" />
                  <span className="text-muted-foreground text-xs">تا</span>
                  <Input className="h-10 text-center text-xs" placeholder="میلیون" />
                </div>
              </div>
            </Card>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <h1 className="text-base sm:text-lg font-bold">
                ۲۳ نتیجه برای <span className="text-primary">"چراغ جلو BMW X5"</span>
              </h1>
              <button
                type="button"
                className="h-10 px-4 rounded-xl border bg-card inline-flex items-center gap-2 text-sm font-semibold self-start"
              >
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                مرتب‌سازی: سریع‌ترین تحویل
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="h-12 rounded-xl border bg-secondary/5 border-secondary/20 text-secondary px-4 text-xs font-semibold inline-flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5" />
                تمامی قیمت‌ها نهایی بوده و شامل هزینه گمرک و حمل می‌باشند.
              </div>
              <div className="h-12 rounded-xl border bg-card px-4 text-xs font-semibold inline-flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-green-600" />
                قطعات دارای ضمانت اصالت کالا و بازگشت وجه هستند.
              </div>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
              {products.map((p) => (
                <SharedProductCard key={p.id} item={p} />
              ))}

              <Card className="opacity-70 p-5 border-border/80">
                <div className="h-[200px] rounded-md bg-muted mb-4" />
                <div className="space-y-2">
                  <div className="h-5 rounded bg-muted" />
                  <div className="h-5 w-2/3 rounded bg-muted" />
                </div>
                <div className="space-y-2 mt-6">
                  <div className="h-3.5 w-4/5 rounded bg-muted" />
                  <div className="h-3.5 w-3/5 rounded bg-muted" />
                  <div className="h-3.5 w-11/12 rounded bg-muted" />
                </div>
                <div className="mt-6 pt-4 border-t space-y-2">
                  <div className="h-3 w-2/5 rounded bg-muted" />
                  <div className="h-6 w-3/5 rounded bg-muted" />
                  <div className="flex gap-2 pt-2">
                    <div className="h-10 flex-[2] rounded bg-muted" />
                    <div className="h-10 flex-1 rounded bg-muted" />
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-8 text-center border-dashed mb-10">
              <div className="mx-auto h-16 w-16 rounded-full bg-destructive/10 text-destructive inline-flex items-center justify-center">
                <SearchX className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-extrabold mt-5">
                قطعه خاصی مد نظرتان است و در لیست بالا نیست؟
              </h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-[420px] mx-auto">
                اگر مدل خاصی از چراغ BMW X5 را نیاز دارید که موجود نیست، درخواست خود را ثبت کنید تا
                ما برایتان استعلام بگیریم.
              </p>

              <PartRequestForm
                title="ثبت درخواست تامین قطعه (سریع)"
                initialPartName="چراغ جلو BMW X5"
                submitText="ارسال درخواست استعلام"
                className="mt-6 max-w-[700px] mx-auto"
              />
            </Card>

            <section>
              <h2 className="text-xl font-extrabold inline-flex items-center gap-2 mb-5">
                <Sparkles className="h-6 w-6 text-amber-500" />
                شاید این قطعات هم به کار شما بیاید
              </h2>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {suggestions.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="relative h-[200px] bg-muted p-4">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover rounded-md"
                      />
                      <span
                        className={cn(
                          'absolute top-3 right-3 inline-flex px-2.5 py-1 rounded-full text-xs font-semibold',
                          toneClasses(item.badge.tone)
                        )}
                      >
                        {item.badge.label}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="text-[15px] font-extrabold leading-6 line-clamp-2">
                        {item.title}
                      </h3>
                      <div className="mt-4 pt-4 border-t">
                        <div className="text-xs text-muted-foreground">{item.priceLabel}</div>
                        <div className="text-lg font-extrabold text-primary mt-0.5">
                          {item.price}
                        </div>
                        <Button variant="outline" className="w-full mt-4">
                          مشاهده
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
                <Card className="hidden xl:flex items-center justify-center p-8 border-dashed text-muted-foreground">
                  <CircleOff className="h-4 w-4 ml-2" />
                  آیتم‌های پیشنهادی بیشتر...
                </Card>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
