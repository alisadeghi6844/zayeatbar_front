'use client';

import { ROUTES } from '@/constants';
import { LoginModal } from '@/features/auth/components/login-modal';
import { listingAbsolutePublicFileUrl } from '@/features/browse-layout/lib/listing-catalog-mappers';
import { useActiveSpecialBanners } from '@/shared/hooks/queries/use-special-banners';
import { useAuthStore } from '@/store';
import { BadgeCheck, ImagePlus, ShoppingCart, Tag, Timer, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { HeroSearchPanel } from './hero-search-panel';
import { MobileBannersSlider } from './mobile-banners-slider';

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
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const { data: activeBanners = [] } = useActiveSpecialBanners();

  const bannerItemsAll = useMemo(() => {
    return (activeBanners ?? [])
      .map((b) => ({
        id: b.id,
        src: b.image?.publicPath ? listingAbsolutePublicFileUrl(b.image.publicPath) : '',
        name: b.title?.trim() || 'بنر ویژه',
      }))
      .filter((i) => Boolean(i.src));
  }, [activeBanners]);

  /** دسکتاپ: حداکثر ۴ خانه در گرید ۲×۲ */
  const bannerItemsDesktop = useMemo(() => bannerItemsAll.slice(0, 4), [bannerItemsAll]);
  const missingSlots = Math.max(0, 4 - bannerItemsDesktop.length);
  const placeholderKeys = useMemo(
    () => Array.from({ length: missingSlots }, (_, idx) => `placeholder-slot-${idx + 1}`),
    [missingSlots]
  );

  const handleOpenBannerRequest = () => {
    if (!isAuthenticated) {
      setLoginModalOpen(true);
      return;
    }
    router.push(ROUTES.SPECIAL_BANNERS_NEW);
  };

  return (
    <section className="border-b border-border bg-card py-8 max-sm:py-5 md:py-10">
      <div className="mx-auto w-full max-w-[1440px] px-3 max-sm:px-2.5 md:px-4">
        <div className="grid grid-cols-1 items-stretch gap-5 max-sm:gap-3 min-[998px]:grid-cols-[minmax(0,1.3fr)_minmax(420px,1fr)]">
          <div className="flex flex-col text-right border-0 bg-transparent p-0 shadow-none rounded-none min-[998px]:rounded-lg min-[998px]:border min-[998px]:border-border min-[998px]:bg-gradient-to-b min-[998px]:from-card min-[998px]:to-background min-[998px]:p-7 min-[998px]:shadow-sm">
            <h1 className="mb-3 text-[24px] font-bold leading-snug text-foreground max-sm:mb-2 max-sm:text-[17px] min-[998px]:mb-10 min-[998px]:text-[40px] min-[998px]:leading-[1.4]">
              خرید و فروش ضایعات در یک مسیر سریع و حرفه‌ای
            </h1>

            <HeroSearchPanel />

            <div className="hidden md:grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 md:my-10">
              <div className="flex items-center gap-3 rounded-lg bg-primary/10 px-3 py-3 shadow-sm md:px-4">
                <div className="w-9 h-9 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground leading-none">+15,000</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">کاربر فعال</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-emerald-500/10 px-3 py-3 shadow-sm md:px-4">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
                  <BadgeCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground leading-none">+4,000</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">آگهی فعال</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-amber-500/10 px-3 py-3 shadow-sm md:px-4">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                  <Timer className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-foreground leading-none">۲ ساعت</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">میانگین پاسخ</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 max-sm:gap-1.5 min-[998px]:gap-3">
              {QUICK_ACTIONS.map(({ icon: Icon, label, iconClass, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-border bg-card/95 p-4 shadow-sm transition-shadow hover:border-primary/40 hover:bg-primary/5 hover:shadow-md max-sm:min-h-[72px] max-sm:gap-1 max-sm:rounded-md max-sm:p-2.5"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass} max-sm:h-8 max-sm:w-8 max-sm:rounded-lg`}
                  >
                    <Icon className="h-5 w-5 max-sm:h-4 max-sm:w-4" />
                  </div>
                  <span className="whitespace-nowrap text-sm font-semibold max-sm:text-[11px]">
                    {label}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col rounded-lg border border-border bg-card p-4 shadow-sm max-sm:rounded-md max-sm:p-2.5 min-[998px]:p-5">
            <div className="mb-3 min-[998px]:mb-3.5 flex-1 min-[998px]:mt-0">
              {/* زیر 998px: اسلایدر؛ از 998px: گرید ۲×۲ */}
              <div className="min-[998px]:hidden">
                <MobileBannersSlider
                  items={bannerItemsAll}
                  onRequestBanner={handleOpenBannerRequest}
                />
              </div>

              <div className="hidden min-[998px]:grid grid-cols-2 gap-2.5 mb-3.5 flex-1">
                {bannerItemsDesktop.map(({ id, src, name }) => (
                  <div
                    key={id}
                    className="relative rounded-md overflow-hidden bg-secondary min-h-[185px]"
                  >
                    <Image
                      src={src}
                      alt={name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1280px) 20vw, 256px"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-black/50" />
                    <div className="absolute right-2.5 left-2.5 bottom-2.5">
                      <div className="text-[11px] text-white font-semibold truncate">{name}</div>
                    </div>
                  </div>
                ))}

                {placeholderKeys.map((placeholderKey) => (
                  <button
                    key={placeholderKey}
                    type="button"
                    onClick={handleOpenBannerRequest}
                    className="group relative cursor-pointer rounded-md border border-dashed border-border bg-background/40 min-h-[185px] flex items-center justify-center text-center hover:bg-background transition"
                    aria-label="ثبت بنر ویژه"
                  >
                    <div className="flex flex-col items-center justify-center gap-2 px-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                      <div className="text-sm font-extrabold text-foreground">+ ثبت بنر ویژه</div>
                      <div className="text-[11px] text-muted-foreground">
                        برای رزرو این جایگاه کلیک کنید
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenBannerRequest}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-semibold text-primary-foreground max-sm:h-8 max-sm:gap-1.5 max-sm:text-[11px]"
            >
              اگر می‌خوای اینجا بنر بذاری کلیک کن
            </button>
            <p className="mt-2 text-center text-[11px] text-muted-foreground max-sm:mt-1.5 max-sm:text-[10px]">
              نمایش ویژه در بالاترین بخش صفحه اصلی برای دیده‌شدن سریع‌تر
            </p>
          </div>
        </div>
      </div>

      <LoginModal
        open={loginModalOpen}
        onOpenChange={setLoginModalOpen}
        onAuthenticated={() => router.push(ROUTES.SPECIAL_BANNERS_NEW)}
      />
    </section>
  );
}
