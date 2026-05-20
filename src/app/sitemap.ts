import {
  type DynamicSitemapSections,
  getSitemapBaseUrl,
  mergeSitemapWithBudget,
} from '@/lib/seo/build-sitemap';
import {
  collectAllPublicBlogSeoRefs,
  collectAllPublicListingSeoRefs,
  collectAllPublicMarketUserSeoRefs,
  collectAllPublicPriceProductSeoRefs,
} from '@/lib/seo/sitemap-collectors';
import type { MetadataRoute } from 'next';

/**
 * ISR سبک برای sitemap — تعادل بین تازگی ایندکس و فشار به API.
 * هر بخش داده هم تگ جدا دارد تا در صورت نیاز با revalidateTag تفکیک شود.
 */
export const revalidate = 300;

function emptyDynamicSections(): DynamicSitemapSections {
  return { listings: [], blog: [], priceProducts: [], users: [] };
}

/**
 * sitemap ریشه — خروجی در `/sitemap.xml`.
 * با `Promise.allSettled` اگر یک منبع (مثلاً وبلاگ) خطا بدهد، بقیهٔ بخش‌ها همچنان در خروجی می‌آیند.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSitemapBaseUrl();

  const results = await Promise.allSettled([
    collectAllPublicListingSeoRefs(),
    collectAllPublicBlogSeoRefs(),
    collectAllPublicPriceProductSeoRefs(),
    collectAllPublicMarketUserSeoRefs(),
  ]);

  const labels = ['listings', 'blog', 'priceProducts', 'users'] as const;
  const sections = emptyDynamicSections();

  results.forEach((result, index) => {
    const label = labels[index];
    if (result.status === 'fulfilled') {
      if (label === 'listings') sections.listings = result.value;
      else if (label === 'blog') sections.blog = result.value;
      else if (label === 'priceProducts') sections.priceProducts = result.value;
      else sections.users = result.value;
    } else if (process.env.NODE_ENV !== 'production') {
      console.error(`[sitemap] section "${label}" failed:`, result.reason);
    }
  });

  return mergeSitemapWithBudget(baseUrl, sections);
}
