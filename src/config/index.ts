export const config = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
    timeout: 10000,
  },
  app: {
    name: 'Marketplace Platform',
    description: 'A modern marketplace platform built with Next.js',
    version: '1.0.0',
  },
  features: {
    enableDarkMode: true,
    enableNotifications: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    maxImagesPerProduct: 5,
  },
} as const;
