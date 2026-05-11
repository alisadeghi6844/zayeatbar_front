/** مسیر عمومی؛ خالی نامعتبر. اگر با `/` شروع نشود اضافه می‌شود. */
function publicAssetPath(raw: string | undefined): string | undefined {
  const s = raw?.trim();
  if (!s) return undefined;
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  return s.startsWith('/') ? s : `/${s}`;
}

/** پیش‌فرض‌های لوگو زیر `public/images/` — با env جایگزین کنید */
const DEFAULT_BRAND_LOGO_PATH = '/images/logo.png';
const DEFAULT_BRAND_FAVICON_PATH = '/images/logo2.png';

export const config = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
    timeout: 10000,
  },
  auth: {
    accessTokenExpiresDays: 10,
    refreshTokenExpiresDays: 16,
  },

  app: {
    name: {
      fa: process.env.NEXT_PUBLIC_SITE_NAME_FA || 'بازار ضایعات',
      en: process.env.NEXT_PUBLIC_SITE_NAME_EN || 'Scrap Market',
    },
    description: {
      fa:
        process.env.NEXT_PUBLIC_SITE_DESCRIPTION_FA ||
        'بازار آنلاین خرید و فروش ضایعات و مواد بازیافتی',
      en:
        process.env.NEXT_PUBLIC_SITE_DESCRIPTION_EN ||
        'Online marketplace for buying and selling scrap materials and recyclables',
    },
    version: '1.0.0',
  },
  /**
   * برندینگ — فقط از اینجا (یا env) عوض کنید.
   * Env: `NEXT_PUBLIC_BRAND_LOGO_PATH`, `NEXT_PUBLIC_BRAND_FAVICON_PATH`
   * (مسیر نسبت به `public/` یا URL کامل)
   */
  branding: {
    logoPath: publicAssetPath(process.env.NEXT_PUBLIC_BRAND_LOGO_PATH) ?? DEFAULT_BRAND_LOGO_PATH,
    faviconPath:
      publicAssetPath(process.env.NEXT_PUBLIC_BRAND_FAVICON_PATH) ?? DEFAULT_BRAND_FAVICON_PATH,
  },
  features: {
    enableDarkMode: true,
    enableNotifications: true,
    maxFileSize: Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    maxImagesPerAd: Number(process.env.NEXT_PUBLIC_MAX_IMAGES_PER_AD) || 8,
  },
} as const;
