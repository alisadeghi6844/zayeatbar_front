import { absoluteUrl, resolvePublicSiteBaseUrl } from '@/lib/seo/site-base-url';
import type { MetadataRoute } from 'next';

/**
 * خروجی در `/robots.txt` — اجازه به همهٔ ربات‌ها و اشاره به sitemap مطلق.
 * همان پایهٔ `NEXT_PUBLIC_SITE_URL` که برای canonical و sitemap استفاده می‌شود.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolvePublicSiteBaseUrl();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: absoluteUrl(baseUrl, '/sitemap.xml'),
  };
}
