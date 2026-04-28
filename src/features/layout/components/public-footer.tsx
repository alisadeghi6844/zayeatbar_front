import { config } from '@/config';
import { ROUTES } from '@/constants';
import { Box, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';

export const PublicFooter = () => {
  return (
    <footer className="bg-card border-t border-border pt-16 pb-8">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-2xl font-extrabold text-primary mb-4"
            >
              <div className="w-6 h-6 flex items-center justify-center bg-primary rounded-md">
                <Box className="h-4 w-4 text-primary-foreground" />
              </div>
              {config.app.name.fa}
            </Link>
            <p className="text-[15px] text-muted-foreground leading-[1.8] max-w-[300px]">
              {config.app.description.fa}
            </p>
          </div>

          <div>
            <h4 className="text-base font-bold mb-6">دسترسی سریع</h4>
            <ul className="space-y-3 text-[15px] text-muted-foreground">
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
            <h4 className="text-base font-bold mb-6">راهنما و پشتیبانی</h4>
            <ul className="space-y-3 text-[15px] text-muted-foreground">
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

          <div>
            <h4 className="text-base font-bold mb-6">تماس با ما</h4>
            <ul className="space-y-3 text-[15px] text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                ۰۹۹۳۵۱۶۶۹۱۱
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                تهران، پارک فناوری پردیس، ساختمان نوآوری
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border text-center text-[15px] text-muted-foreground">
          تمامی حقوق برای پلتفرم {config.app.name.fa} محفوظ است. © 1405
        </div>
      </div>
    </footer>
  );
};
