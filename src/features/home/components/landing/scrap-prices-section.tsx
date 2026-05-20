import { ROUTES } from '@/constants';
import { fetchPublicPrices } from '@/lib/public-prices-fetch';
import { formatFaDateTimeInIran } from '@/utils';
import Link from 'next/link';
import { ScrapPricesCalculatorBanner } from './scrap-prices-calculator-banner';
import { ScrapPricesTable } from './scrap-prices-table';

export async function ScrapPricesSection() {
  if (process.env.NODE_ENV !== 'production') {
    console.log('[price-api:home] loading scrap prices for landing section');
  }

  const groups = await fetchPublicPrices({}, { logScope: 'home' });
  const previewGroups = groups.slice(0, 3);

  if (process.env.NODE_ENV !== 'production') {
    console.log('[price-api:home] preview', {
      totalCategories: groups.length,
      previewCategories: previewGroups.length,
      preview: previewGroups.map((g) => ({
        categoryId: g.categoryId,
        categoryName: g.categoryName,
        rowKeys: g.rows.map((r) => r.key),
      })),
    });
  }

  return (
    <section id="scrap-prices" className="bg-background py-11 max-sm:py-6">
      <div className="mx-auto w-full max-w-[1440px] px-3 max-sm:px-2.5 md:px-4">
        <div className="mb-5 flex items-end justify-between gap-6 border-b border-border/60 pb-3 max-sm:mb-3 max-sm:gap-3 max-sm:pb-2">
          <h2 className="text-2xl font-extrabold text-foreground max-sm:text-md">قیمت ضایعات</h2>
          <Link
            href={ROUTES.PRICES}
            className="shrink-0 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            مشاهده همه
          </Link>
        </div>

        {!previewGroups.length ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            در حال حاضر داده‌ای برای جدول قیمت موجود نیست.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 max-sm:gap-2.5 max-[997px]:grid-flow-dense min-[998px]:grid-cols-2 min-[998px]:items-stretch">
            {[...previewGroups].reverse().map((group) => (
              <article
                key={group.categoryId}
                className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)] max-sm:rounded-lg"
              >
                <header className="flex items-start justify-between gap-3 border-b border-border/70 bg-gradient-to-l from-orange-500/12 via-secondary/35 to-card px-4 py-3.5 max-sm:px-3 max-sm:py-2.5">
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-extrabold tracking-tight text-orange-600 max-sm:text-[13px]">
                      {group.categoryName}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground max-sm:text-[10px]">
                      تاریخ استعلام: {formatFaDateTimeInIran(group.inquiryAt, '-')}
                    </p>
                  </div>
                  <Link
                    href={ROUTES.PRICES_BY_CATEGORY(group.categoryId)}
                    className="hidden shrink-0 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 min-[998px]:inline"
                  >
                    مشاهده همه
                  </Link>
                </header>

                <ScrapPricesTable rows={group.rows} categoryId={group.categoryId} />
              </article>
            ))}
            <ScrapPricesCalculatorBanner className="max-[997px]:order-first min-[998px]:order-none" />
          </div>
        )}
      </div>
    </section>
  );
}
