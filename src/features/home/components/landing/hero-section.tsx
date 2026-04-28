import { ROUTES } from '@/constants';
import {
  BadgeCheck,
  FileText,
  Gavel,
  ImagePlus,
  ShoppingCart,
  Tag,
  Timer,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { HeroSearchPanel } from './hero-search-panel';

const BANNER_SLOTS = [
  {
    src: 'https://storage.googleapis.com/banani-generated-images/generated-images/f92d1d46-8709-478d-8298-4387c8583f5b.jpg',
    badge: 'بنر ویژه',
    name: 'فولاد آریا',
  },
  {
    src: 'https://storage.googleapis.com/banani-generated-images/generated-images/dfbd199b-b79e-41c6-8f6e-fc962816343b.jpg',
    badge: 'پروموشن',
    name: 'ماشین‌سازان نوین',
  },
  {
    src: 'https://storage.googleapis.com/banani-generated-images/generated-images/ef35ee4a-b9ed-4eb8-8b5b-f7300a242066.jpg',
    badge: 'اسپانسر',
    name: 'نیرو تجهیز',
  },
  {
    src: 'https://storage.googleapis.com/banani-generated-images/generated-images/fb655280-fe49-445c-94ee-eeb85db90a28.jpg',
    badge: 'نمایش برند',
    name: 'بازیافت پارس',
  },
];

const QUICK_ACTIONS = [
  {
    icon: Tag,
    label: 'ثبت آگهی فروش',
    iconClass: 'bg-primary/10 text-primary',
    href: ROUTES.POST_AD_SALE,
  },
  {
    icon: ShoppingCart,
    label: 'ثبت درخواست خرید',
    iconClass: 'bg-emerald-500/10 text-emerald-500',
    href: ROUTES.POST_AD_BUY,
  },
];

export function HeroSection() {
  return (
    <section className="bg-card border-b border-border py-10">
      <div className="w-full max-w-[1440px] mx-auto px-4">
        <div
          className="grid gap-5 items-stretch"
          style={{ gridTemplateColumns: 'minmax(0, 1.3fr) minmax(420px, 1fr)' }}
        >
          <div className="bg-gradient-to-b from-card to-background border border-border rounded-lg p-7 shadow-sm text-right flex flex-col">
            <h1 className="mb-5 text-[32px] font-bold leading-[1.3] text-foreground md:text-[38px]">
              خرید و فروش ضایعات در یک مسیر سریع و حرفه‌ای
            </h1>

            <HeroSearchPanel />

            <div className="grid grid-cols-3 gap-3 my-4">
              <div className="flex items-center gap-3 bg-secondary/60 rounded-lg px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground leading-none">+15,000</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">کاربر فعال</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-secondary/60 rounded-lg px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <BadgeCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground leading-none">+4,000</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">آگهی فعال</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-secondary/60 rounded-lg px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                  <Timer className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground leading-none">۲ ساعت</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">میانگین پاسخ</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACTIONS.map(({ icon: Icon, label, iconClass, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="bg-card border border-border rounded-lg p-4 flex flex-col items-center justify-center gap-2.5 min-h-[96px] hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap">{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <div className="text-[15px] font-bold text-foreground">جایگاه ویژه برندها</div>
              <div className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-secondary text-primary shrink-0">
                <ImagePlus className="h-[18px] w-[18px]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-3.5 flex-1">
              {BANNER_SLOTS.map(({ src, badge, name }) => (
                <div
                  key={name}
                  className="relative rounded-md overflow-hidden bg-secondary min-h-[185px]"
                >
                  <Image
                    src={src}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1280px) 20vw, 256px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/50" />
                  <div className="absolute right-2.5 left-2.5 bottom-2.5 flex items-center justify-between gap-2">
                    <div className="bg-white/90 text-foreground rounded-full px-2 py-1 text-[10px] font-bold whitespace-nowrap">
                      {badge}
                    </div>
                    <div className="text-[11px] text-white font-semibold truncate">{name}</div>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="#"
              className="w-full h-10 rounded-md bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 text-[13px] font-semibold"
            >
              اگر می‌خوای اینجا بنر بذاری کلیک کن
            </Link>
            <p className="mt-2.5 text-[11px] text-muted-foreground text-center">
              نمایش ویژه در بالاترین بخش صفحه اصلی برای دیده‌شدن سریع‌تر
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
