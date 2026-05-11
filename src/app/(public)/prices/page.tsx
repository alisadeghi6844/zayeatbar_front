import { config } from '@/config';
import { ROUTES } from '@/constants';
import { PricesCategoryTableBlock } from '@/features/prices/prices-category-table-block';
import { fetchPublicPrices } from '@/lib/public-prices-fetch';
import type { Metadata } from 'next';
import Link from 'next/link';

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

const siteName = config.app.name.fa;

export const metadata: Metadata = {
  title: `قیمت‌های ضایعات | ${siteName}`,
  description:
    'جدول عمومی قیمت ضایعات و مواد بازیافتی با به‌روزرسانی دوره‌ای؛ مشاهده بر اساس دسته‌بندی و تاریخ استعلام.',
  alternates: { canonical: ROUTES.PRICES },
  openGraph: {
    title: `قیمت‌های ضایعات | ${siteName}`,
    description: 'مشاهدهٔ قیمت‌های به‌روز عمده و خرده به تفکیک دسته‌بندی.',
    url: ROUTES.PRICES,
    type: 'website',
  },
};

export default async function PublicPricesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const resolved = await searchParams;
  const search = first(resolved.name);
  const categoryId = first(resolved.category_id);
  const fromDate = first(resolved.from_date);
  const toDate = first(resolved.to_date);
  const priceType = first(resolved.price_type) as 'any' | 'wholesale' | 'retail' | undefined;
  const minPriceRaw = first(resolved.min_price);
  const maxPriceRaw = first(resolved.max_price);
  const priceFromRaw = first(resolved.price_from);
  const priceToRaw = first(resolved.price_to);
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const priceFrom = priceFromRaw ? Number(priceFromRaw) : undefined;
  const priceTo = priceToRaw ? Number(priceToRaw) : undefined;

  const result = await fetchPublicPrices({
    name: search,
    category_id: categoryId,
    from_date: fromDate,
    to_date: toDate,
    min_price: Number.isFinite(minPrice) ? minPrice : undefined,
    max_price: Number.isFinite(maxPrice) ? maxPrice : undefined,
    price_from: Number.isFinite(priceFrom) ? priceFrom : undefined,
    price_to: Number.isFinite(priceTo) ? priceTo : undefined,
    price_type: priceType,
  });

  return (
    <main className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold text-foreground">قیمت‌های ضایعات</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          جدول قیمت‌ها بر اساس دسته‌بندی نمایش داده می‌شود؛ برای هر جدول می‌توانید در همان بخش در نام
          محصول جستجو کنید.
        </p>
      </header>

      {!result.length ? (
        <section className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          در حال حاضر داده‌ای برای نمایش قیمت‌ها موجود نیست.
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
          {result.map((group) => (
            <article
              key={group.categoryId}
              className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
            >
              <header className="border-b border-border/70 bg-gradient-to-l from-orange-500/12 via-secondary/35 to-card px-4 py-3">
                <h2 className="text-base font-extrabold text-foreground">{group.categoryName}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  تاریخ استعلام:{' '}
                  {group.inquiryAt
                    ? new Intl.DateTimeFormat('fa-IR', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(group.inquiryAt))
                    : '-'}
                </p>
              </header>
              <PricesCategoryTableBlock rows={group.rows} />
            </article>
          ))}
        </section>
      )}
      <div className="flex justify-end">
        <Link href="/" className="text-sm font-semibold text-primary hover:underline">
          بازگشت به خانه
        </Link>
      </div>
    </main>
  );
}
