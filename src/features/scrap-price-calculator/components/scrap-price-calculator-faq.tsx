import { SCRAP_PRICE_CALCULATOR_FAQ } from '@/features/scrap-price-calculator/lib/scrap-price-calculator-seo';
import { Card } from '@/shared/ui/card';

export function ScrapPriceCalculatorFaq() {
  return (
    <section className="mt-12 sm:mt-16 px-4 md:px-0" aria-labelledby="scrap-calculator-faq-heading">
      <h2
        id="scrap-calculator-faq-heading"
        className="mb-5 text-xl font-extrabold text-foreground sm:text-2xl"
      >
        سوالات متداول محاسبه قیمت ضایعات
      </h2>
      <div className="grid gap-4">
        {SCRAP_PRICE_CALCULATOR_FAQ.map((item) => (
          <Card key={item.question} className="border-border p-5 sm:p-6">
            <h3 className="mb-2 text-base font-bold text-foreground">{item.question}</h3>
            <p className="text-sm leading-7 text-muted-foreground">{item.answer}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
