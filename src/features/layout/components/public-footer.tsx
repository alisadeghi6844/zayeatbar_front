import { Container } from '@/components/layout';
import { ROUTES } from '@/constants';
import { CarFront, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import Link from 'next/link';

export const PublicFooter = () => {
  return (
    <footer dir="rtl" className="bg-card border-t border-border pt-20 pb-10">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 lg:gap-16">
          <div className="lg:col-span-1">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2 text-2xl font-extrabold text-primary"
            >
              <CarFront className="h-7 w-7" aria-hidden="true" />
              الیت‌پارت
            </Link>
            <p className="mt-6 text-sm text-muted-foreground max-w-sm leading-7">
              پلتفرم تخصصی تامین قطعات خودروهای خاص، لوکس و کمیاب در ایران. ما تضمین می‌کنیم که
              بهترین قطعات اورجینال را در کوتاه‌ترین زمان برای شما تامین کنیم.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">دسترسی سریع</h4>
            <ul className="space-y-4 text-sm">
              <li>
                <Link
                  href={`${ROUTES.HOME}#request`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ثبت درخواست قطعه
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.PRODUCTS}
                  className="text-muted-foreground hover:text-foreground"
                >
                  جستجوی قطعات
                </Link>
              </li>
              <li>
                <Link
                  href={`${ROUTES.HOME}#service`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  خدمات در محل
                </Link>
              </li>
              <li>
                <Link href={ROUTES.ORDERS} className="text-muted-foreground hover:text-foreground">
                  پیگیری سفارش
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">اطلاعات</h4>
            <ul className="space-y-4 text-sm">
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground">
                  درباره ما
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground">
                  تماس با ما
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-foreground">
                  قوانین و مقررات
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-muted-foreground hover:text-foreground">
                  سوالات متداول
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">ارتباط با ما</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
                ۰۲۱-۹۱۰۰XXXX
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                info@eliteparts.ir
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                تهران، خیابان ولیعصر، برج تجاری...
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-sm text-muted-foreground">
          <p>تمامی حقوق این وب‌سایت متعلق به الیت‌پارت می‌باشد. © ۲۰۲۴</p>
          <div className="flex items-center gap-3">
            <Link
              href="#"
              className="h-10 w-10 rounded-full bg-input text-foreground inline-flex items-center justify-center"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href="#"
              className="h-10 w-10 rounded-full bg-input text-foreground inline-flex items-center justify-center"
              aria-label="Twitter"
            >
              <Twitter className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href="#"
              className="h-10 w-10 rounded-full bg-input text-foreground inline-flex items-center justify-center"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
};
