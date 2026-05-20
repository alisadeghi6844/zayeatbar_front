// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Routes
export const ROUTES = {
  HOME: '/',
  LISTINGS: '/listings',
  BUYERS: '/buyers',
  SELLERS: '/sellers',
  MARKET_USER_PROFILE: (id: string) => `/users/${encodeURIComponent(id)}`,
  BLOG: '/blog',
  TERMS: '/terms',
  ABOUT: '/about',
  CONTACT: '/contact',
  FAQ: '/faq',
  SECURE_AD_GUIDE: '/secure-ad-guide',
  LISTING_PUBLIC_DETAIL: (id: string) => `/listings/${id}`,
  PRICES: '/prices',
  PRICES_BY_CATEGORY: (categoryId: string) =>
    `/prices?${new URLSearchParams({ category_id: categoryId }).toString()}`,
  PRICE_DETAIL: (id: string) => `/prices/${encodeURIComponent(id)}`,
  SCRAP_PRICE_CALCULATOR: '/calculate-scrap-price',
  DASHBOARD_PRICING_TABLE: '/dashboard/pricing/table',
  DASHBOARD_PRICING: '/dashboard/pricing',
  LOGIN: '/auth/login',
  ONBOARDING: '/auth/onboarding',
  DASHBOARD: '/dashboard',
  DASHBOARD_ACCOUNT: '/dashboard/account',
  DASHBOARD_ACCOUNT_INFO: '/dashboard/account/info',
  DASHBOARD_MY_LISTINGS: '/dashboard',
  DASHBOARD_LISTINGS: '/dashboard/listings',
  DASHBOARD_PENDING_LISTINGS: '/dashboard/listings/pending',
  DASHBOARD_MY_LISTING_SELL_DETAIL: (id: string) => `/listings/my/sell/${encodeURIComponent(id)}`,
  DASHBOARD_MY_LISTING_BUY_DETAIL: (id: string) => `/listings/my/buy/${encodeURIComponent(id)}`,
  PRODUCTS: '/products',
  PRODUCT_DETAIL: (id: string) => `/products/${id}`,
  CART: '/cart',
  ORDERS: '/orders',
  POST_AD: '/post-ad',
  POST_AD_SALE: '/post-ad/sale',
  POST_AD_SALE_DETAILS: '/post-ad/sale/details',
  POST_AD_SALE_FINALIZE: '/post-ad/sale/finalize',
  POST_AD_BUY: '/post-ad/buy',
  POST_AD_BUY_DETAILS: '/post-ad/buy/details',
  POST_AD_BUY_FINALIZE: '/post-ad/buy/finalize',
  SPECIAL_BANNERS_NEW: '/special-banners/new',
  DASHBOARD_SPECIAL_BANNERS: '/dashboard/special-banners',
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  TEMP_TOKEN: 'temp_token',
  AUTH_TOKEN_EXPIRES_AT: 'auth_token_expires_at',
  REFRESH_TOKEN_EXPIRES_AT: 'refresh_token_expires_at',
  TEMP_TOKEN_EXPIRES_AT: 'temp_token_expires_at',
  USER_DATA: 'user_data',
  CART_ITEMS: 'cart_items',
  THEME: 'theme',
  SIDEBAR_COLLAPSED: 'sidebar_collapsed',
} as const;

// Cookie Keys
export const COOKIE_KEYS = {
  ACCESS_TOKEN: 'zb_at',
  REFRESH_TOKEN: 'zb_rt',
} as const;

// Query Keys
export const QUERY_KEYS = {
  PRODUCTS: 'products',
  PRODUCT: 'product',
  ORDERS: 'orders',
  ORDER: 'order',
  USER: 'user',
  USERS: 'users',
  LISTINGS: 'listings',
  PUBLIC_LISTINGS_CATALOG: 'public-listings-catalog',
  LISTING: 'listing',
  LISTING_CATEGORIES: 'listing-categories',
  LISTING_CATEGORY_ATTRIBUTES: 'listing-category-attributes',
  MY_LISTINGS: 'my-listings',
  MY_SPECIAL_BANNERS: 'my-special-banners',
  ACTIVE_SPECIAL_BANNERS: 'active-special-banners',
  PRICE_TABLE: 'price-table',
  PRICES: 'prices',
  PRICE_HISTORY: 'price-history',
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
} as const;

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  MAX_FILES: 5,
} as const;

export * from './sale-ad';
export * from './user';
