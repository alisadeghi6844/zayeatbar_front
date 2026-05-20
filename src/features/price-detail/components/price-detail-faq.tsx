import { PRICE_DETAIL_FAQ } from '@/features/price-detail/lib/price-detail-seo';
import { Card } from '@/shared/ui/card';

export function PriceDetailFaq() {
  return (
    <section className="mt-12 sm:mt-16" aria-labelledby="price-detail-faq-heading">
      <h2
        id="price-detail-faq-heading"
        className="mb-5 text-xl font-extrabold text-foreground sm:text-2xl"
      >
        سوالات متداول درباره قیمت این محصول
      </h2>
      <div className="grid gap-4">
        {PRICE_DETAIL_FAQ.map((item) => (
          <Card key={item.question} className="border-border p-5 sm:p-6">
            <h3 className="mb-2 text-base font-bold text-foreground">{item.question}</h3>
            <p className="text-sm leading-7 text-muted-foreground">{item.answer}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
