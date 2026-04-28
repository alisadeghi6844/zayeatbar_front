import { ROUTES } from '@/constants';
import Link from 'next/link';

export function CtaSection() {
  return (
    <section className="py-20 bg-card border-y border-border">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="bg-primary rounded-lg px-16 py-16 text-center text-primary-foreground">
          <h2 className="text-3xl font-extrabold mb-4">همین حالا تجارت خود را توسعه دهید</h2>
          <p className="text-lg opacity-90 max-w-[600px] mx-auto mb-8">
            به هزاران شرکت صنعتی بپیوندید و خرید و فروش بی‌واسطه را در امن‌ترین پلتفرم B2B ایران تجربه
            کنید.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <button
              type="button"
              className="h-12 px-8 text-base font-medium rounded-md bg-card text-foreground"
            >
              ثبت آگهی رایگان
            </button>
            <Link
              href={ROUTES.POST_AD_BUY}
              className="h-12 px-8 text-base font-medium rounded-md bg-transparent border border-white/30 text-primary-foreground inline-flex items-center"
            >
              ثبت درخواست خرید
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
