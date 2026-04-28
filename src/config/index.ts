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
  features: {
    enableDarkMode: true,
    enableNotifications: true,
    maxFileSize: Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    maxImagesPerAd: Number(process.env.NEXT_PUBLIC_MAX_IMAGES_PER_AD) || 8,
  },
} as const;
