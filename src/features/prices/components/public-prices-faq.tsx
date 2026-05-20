import { PUBLIC_PRICES_FAQ } from '@/features/prices/lib/public-prices-seo';
import { Card } from '@/shared/ui/card';

export function PublicPricesFaq() {
  return (
    <section
      className="mt-12 border-t border-border/60 pt-10 sm:mt-14 sm:pt-12"
      aria-labelledby="public-prices-faq-heading"
    >
      <h2
        id="public-prices-faq-heading"
        className="mb-5 text-xl font-extrabold text-foreground sm:text-2xl"
      >
        سوالات متداول قیمت ضایعات
      </h2>
      <div className="grid gap-4">
        {PUBLIC_PRICES_FAQ.map((item) => (
          <Card key={item.question} className="border-border p-5 sm:p-6">
            <h3 className="mb-2 text-base font-bold text-foreground">{item.question}</h3>
            <p className="text-sm leading-7 text-muted-foreground">{item.answer}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
