import { fetchPublicPrices } from '@/lib/public-prices-fetch';
import { ScrapPricesTable } from './scrap-prices-table';

export async function ScrapPricesSection() {
  const groups = await fetchPublicPrices({});
  const previewGroups = groups.slice(0, 3);

  return (
    <section id="scrap-prices" className="bg-background py-11 max-sm:py-6">
      <div className="mx-auto w-full max-w-[1280px] px-6 max-sm:px-3">
        <div className="mb-5 flex items-end justify-between gap-6 border-b border-border/60 pb-3 max-sm:mb-3 max-sm:gap-3 max-sm:pb-2">
          <div>
            <h2 className="mb-1.5 text-2xl font-extrabold text-foreground max-sm:mb-1 max-sm:text-md">
              قیمت ضایعات
            </h2>
          </div>
        </div>

        {!previewGroups.length ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            در حال حاضر داده‌ای برای جدول قیمت موجود نیست.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 max-sm:gap-2.5 min-[998px]:grid-cols-2">
            {[...previewGroups].reverse().map((group) => (
              <article
                key={group.categoryId}
                className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)] max-sm:rounded-lg"
              >
                <header className="border-b border-border/70 bg-gradient-to-l from-orange-500/12 via-secondary/35 to-card px-4 py-3.5 max-sm:px-3 max-sm:py-2.5">
                  <h3 className="text-[15px] font-extrabold tracking-tight text-orange-600 max-sm:text-[13px]">
                    {group.categoryName}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground max-sm:text-[10px]">
                    تاریخ استعلام:{' '}
                    {group.inquiryAt
                      ? new Intl.DateTimeFormat('fa-IR', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(group.inquiryAt))
                      : '-'}
                  </p>
                </header>

                <ScrapPricesTable rows={group.rows} />
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
