import { ROUTES } from '@/constants';
import { ScrapPriceCalculatorClient } from '@/features/scrap-price-calculator/components/scrap-price-calculator-client';
import { ScrapPriceCalculatorFaq } from '@/features/scrap-price-calculator/components/scrap-price-calculator-faq';
import {
  buildScrapPriceCalculatorJsonLd,
  buildScrapPriceCalculatorMetadata,
} from '@/features/scrap-price-calculator/lib/scrap-price-calculator-seo';
import { fetchPublicPrices } from '@/lib/public-prices-fetch';
import { absoluteUrl, resolvePublicSiteBaseUrl } from '@/lib/seo/site-base-url';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = resolvePublicSiteBaseUrl();
  return buildScrapPriceCalculatorMetadata(siteUrl);
}

export default async function CalculateScrapPricePage() {
  const priceGroups = await fetchPublicPrices({});
  const siteUrl = resolvePublicSiteBaseUrl();
  const pageUrl = absoluteUrl(siteUrl, ROUTES.SCRAP_PRICE_CALCULATOR);
  const jsonLd = buildScrapPriceCalculatorJsonLd(pageUrl, siteUrl);

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD for SEO
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div
        dir="rtl"
        className="min-h-[600px] w-full overflow-hidden bg-secondary/30 pb-12 sm:pb-20"
      >
        <div className="mx-auto w-full max-w-[1200px] px-0 pt-4 sm:px-8 sm:pt-6 lg:pt-8">
          <ScrapPriceCalculatorClient priceGroups={priceGroups} />
          <ScrapPriceCalculatorFaq />
          <p className="mt-8 text-center text-xs text-muted-foreground">
            تخمین نمایش‌داده‌شده صرفاً راهنماست و جایگزین بازدید حضوری یا توافق نهایی با خریدار نیست.
          </p>
        </div>
      </div>
    </>
  );
}
