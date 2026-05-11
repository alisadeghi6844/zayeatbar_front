'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { EnamadTrustBadge } from '@/shared/components/common/enamad-trust-badge';
import { cn } from '@/utils';
import { MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const PublicFooter = () => {
  const pathname = usePathname();
  const isListingDetailPage = /^\/listings\/[^/]+$/.test(pathname);
  const isMarketUserProfilePage = /^\/users\/[^/]+$/.test(pathname);
  /** همراستا با `PublicMobileBottomNav`: وقتی منوی پایین ثابت هست فضای خالی زیر محتوای فوتر */
  const padForFixedMobileNav = !isListingDetailPage && !isMarketUserProfilePage;
  /** تک‌صفحهٔ آگهی موبایل: دکمهٔ ثابت «اطلاعات تماس» — فاصله از پایین فوتر */
  const padForListingDetailContactBar = isListingDetailPage;

  return (
    <footer
      className={cn(
        'border-t border-border bg-card pt-12 max-sm:pt-6 md:pt-16 md:max-[998px]:pt-12',
        padForFixedMobileNav
          ? 'pb-8 max-md:pb-[calc(7.4rem+env(safe-area-inset-bottom,0px))]'
          : padForListingDetailContactBar
            ? 'pb-8 max-md:pb-[calc(6.25rem+env(safe-area-inset-bottom,0px))]'
            : 'pb-8 max-sm:pb-5'
      )}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 max-sm:px-3 md:px-6 md:max-[998px]:px-5">
        <div className="mb-10 grid grid-cols-1 gap-8 max-sm:mb-5 max-sm:grid-cols-2 max-sm:gap-4 md:grid-cols-2 md:max-[998px]:gap-6 lg:mb-12 lg:grid-cols-4 lg:gap-12">
          <div className="max-sm:col-span-2">
            <Link
              href="/"
              className="mb-4 inline-flex items-center"
              aria-label={config.app.name.fa}
            >
              <img
                src={config.branding.logoPath}
                alt=""
                width={360}
                height={100}
                className="h-[4.75rem] w-auto max-w-[min(24rem,92vw)] object-contain object-right max-sm:h-[3.25rem] md:h-[5.5rem]"
                decoding="async"
              />
            </Link>
            <p className="max-w-[300px] text-[15px] leading-[1.8] text-muted-foreground max-sm:text-[11px] max-sm:leading-6 md:max-[998px]:text-[14px]">
              {config.app.description.fa}
            </p>
          </div>

          <div>
            <h4 className="mb-6 text-base font-bold max-sm:mb-2 max-sm:text-[12px] md:max-[998px]:mb-4 md:max-[998px]:text-[15px]">
              دسترسی سریع
            </h4>
            <ul className="space-y-3 text-[15px] text-muted-foreground max-sm:space-y-1.5 max-sm:text-[11px] md:max-[998px]:space-y-2 md:max-[998px]:text-[14px]">
              <li>
                <Link
                  href={`${ROUTES.LISTINGS}?type=SELL`}
                  className="hover:text-foreground transition-colors"
                >
                  آگهی‌های فروش
                </Link>
              </li>
              <li>
                <Link
                  href={`${ROUTES.LISTINGS}?type=BUY`}
                  className="hover:text-foreground transition-colors"
                >
                  درخواست‌های خرید
                </Link>
              </li>
              <li>
                <Link href={ROUTES.PRICES} className="hover:text-foreground transition-colors">
                  قیمت‌های به روز
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-base font-bold max-sm:mb-2 max-sm:text-[12px] md:max-[998px]:mb-4 md:max-[998px]:text-[15px]">
              راهنما و پشتیبانی
            </h4>
            <ul className="space-y-3 text-[15px] text-muted-foreground max-sm:space-y-1.5 max-sm:text-[11px] md:max-[998px]:space-y-2 md:max-[998px]:text-[14px]">
              <li>
                <Link href={ROUTES.TERMS} className="hover:text-foreground transition-colors">
                  قوانین و مقررات
                </Link>
              </li>
              <li>
                <Link href={ROUTES.ABOUT} className="hover:text-foreground transition-colors">
                  درباره ما
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.SECURE_AD_GUIDE}
                  className="hover:text-foreground transition-colors"
                >
                  راهنمای ثبت آگهی امن
                </Link>
              </li>
              <li>
                <Link href={ROUTES.FAQ} className="hover:text-foreground transition-colors">
                  سوالات متداول
                </Link>
              </li>
            </ul>
          </div>

          <div className="max-sm:col-span-2">
            <h4 className="mb-6 text-base font-bold max-sm:mb-2 max-sm:text-[12px] md:max-[998px]:mb-4 md:max-[998px]:text-[15px]">
              تماس با ما
            </h4>
            <ul className="space-y-3 text-[15px] text-muted-foreground max-sm:space-y-1.5 max-sm:text-[11px] md:max-[998px]:space-y-2 md:max-[998px]:text-[14px]">
              <li className="flex items-center gap-2 max-sm:gap-1.5">
                <Phone className="h-4 w-4 shrink-0 max-sm:h-3.5 max-sm:w-3.5" />
                ۰۹۹۳۵۱۶۶۹۱۱
              </li>
              <li className="flex items-start gap-2 max-sm:gap-1.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 max-sm:h-3.5 max-sm:w-3.5" />
                تهران، پارک فناوری پردیس، ساختمان نوآوری
              </li>
            </ul>
            <div className="mt-4 max-sm:mt-2.5">
              <EnamadTrustBadge
                className="w-fit max-sm:mx-auto max-sm:w-auto"
                imageClassName="h-[64px] max-sm:h-[58px]"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-[15px] text-muted-foreground max-sm:pt-4 max-sm:text-[11px] md:max-[998px]:pt-6 md:max-[998px]:text-[14px]">
          تمامی حقوق برای پلتفرم {config.app.name.fa} محفوظ است. © 1405
        </div>
      </div>
    </footer>
  );
};
