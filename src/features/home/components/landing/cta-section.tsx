import { ROUTES } from '@/constants';
import Link from 'next/link';

export function CtaSection() {
  return (
    <section className="border-y border-border bg-card py-20 max-sm:py-8">
      <div className="mx-auto w-full max-w-[1280px] px-6 max-sm:px-3">
        <div className="rounded-lg bg-primary px-16 py-16 text-center text-primary-foreground max-sm:rounded-md max-sm:px-4 max-sm:py-6">
          <h2 className="mb-4 text-3xl font-extrabold max-sm:mb-2 max-sm:text-[20px]">
            همین حالا تجارت خود را توسعه دهید
          </h2>
          <p className="mx-auto mb-8 max-w-[600px] text-lg opacity-90 max-sm:mb-4 max-sm:text-[12px] max-sm:leading-6">
            به هزاران شرکت صنعتی بپیوندید و خرید و فروش بی‌واسطه را در امن‌ترین پلتفرم B2B ایران تجربه
            کنید.
          </p>
          <div className="flex flex-wrap justify-center gap-4 max-sm:gap-2">
            <Link
              href={ROUTES.POST_AD}
              className="inline-flex h-12 items-center rounded-md bg-card px-8 text-base font-semibold text-foreground transition-colors hover:bg-card/90 max-sm:h-9 max-sm:px-4 max-sm:text-[12px]"
            >
              ثبت آگهی
            </Link>
            <Link
              href={ROUTES.LISTINGS}
              className="inline-flex h-12 items-center rounded-md border border-white/40 bg-transparent px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-white/10 max-sm:h-9 max-sm:px-4 max-sm:text-[12px]"
            >
              مشاهده آگهی
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
