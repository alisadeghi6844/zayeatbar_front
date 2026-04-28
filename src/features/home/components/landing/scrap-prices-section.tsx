import { fetchPublicPrices } from '@/lib/public-prices-fetch';

function formatPriceValue(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

function PriceRangeCell({ min, max }: { min: number | null; max: number | null }) {
  const minValue = min === null ? 0 : Math.round(min);
  const maxValue = max === null ? 0 : Math.round(max);
  const hasMin = minValue > 0;
  const hasMax = maxValue > 0;

  if (!hasMin && !hasMax) {
    return <span className="text-xs text-muted-foreground">نامشخص</span>;
  }

  if (!hasMin && hasMax)
    return (
      <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground">
        {formatPriceValue(maxValue)} تومان
      </span>
    );

  if (hasMin && !hasMax)
    return (
      <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground">
        {formatPriceValue(minValue)} تومان
      </span>
    );

  return (
    <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground">
      {formatPriceValue(minValue)} تا {formatPriceValue(maxValue)} تومان
    </span>
  );
}

export async function ScrapPricesSection() {
  const groups = await fetchPublicPrices({});
  const previewGroups = groups.slice(0, 3);

  return (
    <section id="scrap-prices" className="py-11 bg-background">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="mb-5 flex items-end justify-between gap-6 border-b border-border/60 pb-3">
          <div>
            <h2 className="text-2xl font-extrabold text-foreground mb-1.5">قیمت ضایعات</h2>
          </div>
        </div>

        {!previewGroups.length ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            در حال حاضر داده‌ای برای جدول قیمت موجود نیست.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
            {[...previewGroups].reverse().map((group) => (
              <article
                key={group.categoryId}
                className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
              >
                <header className="border-b border-border/70 bg-gradient-to-l from-orange-500/12 via-secondary/35 to-card px-4 py-3.5">
                  <h3 className="text-[15px] font-extrabold tracking-tight text-orange-600">
                    {group.categoryName}
                  </h3>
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

                <div className="h-[60vh] overflow-x-auto overflow-y-auto bg-card [scrollbar-width:thin] [scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/35 [&::-webkit-scrollbar-track]:bg-transparent">
                  <table className="w-full min-w-[340px] text-right">
                    <thead className="sticky top-0 z-10 border-b border-border/60 bg-secondary/55 text-[13px] text-muted-foreground backdrop-blur">
                      <tr>
                        <th className="px-3 py-2.5 font-bold">نام محصول</th>
                        <th className="px-3 py-2.5 font-bold">عمده</th>
                        <th className="px-3 py-2.5 font-bold">خرده</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row) => (
                        <tr
                          key={row.key}
                          className="border-t border-border/70 even:bg-secondary/15 hover:bg-orange-500/5"
                        >
                          <td className="px-3 py-3 text-[14px] font-bold leading-6 text-orange-600">
                            {row.productName}
                          </td>
                          <td className="px-3 py-3 text-[13px] text-foreground">
                            <PriceRangeCell min={row.wholesaleMin} max={row.wholesaleMax} />
                          </td>
                          <td className="px-3 py-3 text-[13px] text-foreground">
                            <PriceRangeCell min={row.retailMin} max={row.retailMax} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
