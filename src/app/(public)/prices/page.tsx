import { ROUTES } from '@/constants';
import { PUBLIC_PRICES_REVALIDATE_SECONDS, fetchPublicPrices } from '@/lib/public-prices-fetch';
import type { Metadata } from 'next';
import Link from 'next/link';

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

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

// revalidate removed in favor of cacheLife inside data fetching functions or 'use cache' scope
// export const revalidate = PUBLIC_PRICES_REVALIDATE_SECONDS;

export const metadata: Metadata = {
  title: 'Tabela de Preços | Zayeat Bar',
  description:
    'Tabela pública de preços com atualização periódica, filtros e navegação por página para consulta rápida.',
  alternates: { canonical: ROUTES.PRICES },
  openGraph: {
    title: 'Tabela de Preços',
    description: 'Consulta pública de preços atualizados por categoria e data.',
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
        <h1 className="text-2xl font-extrabold text-foreground">Tabela de Preços</h1>
        <p className="text-sm text-muted-foreground">
          Dados renderizados no servidor com ISR para melhor SEO e carregamento inicial.
        </p>
      </header>

      {!result.length ? (
        <section className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Nenhum preço disponível no momento.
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
              <div className="h-[60vh] overflow-x-auto overflow-y-auto bg-card [scrollbar-width:thin] [scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/35 [&::-webkit-scrollbar-track]:bg-transparent">
                <table className="w-full min-w-[360px] text-right">
                  <thead className="sticky top-0 z-10 bg-secondary/55 text-[14px] text-muted-foreground backdrop-blur">
                    <tr>
                      <th className="px-3 py-2 font-bold">نام محصول</th>
                      <th className="px-3 py-2 font-bold">قیمت عمده</th>
                      <th className="px-3 py-2 font-bold">قیمت خرده</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.rows.map((row) => (
                      <tr
                        key={row.key}
                        className="border-t border-border/70 even:bg-secondary/15 hover:bg-orange-500/5"
                      >
                        <td className="px-3 py-2.5 text-[16px] font-bold text-foreground">
                          {row.productName}
                        </td>
                        <td className="px-3 py-2.5 text-[14px] text-foreground">
                          <PriceRangeCell min={row.wholesaleMin} max={row.wholesaleMax} />
                        </td>
                        <td className="px-3 py-2.5 text-[14px] text-foreground">
                          <PriceRangeCell min={row.retailMin} max={row.retailMax} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
