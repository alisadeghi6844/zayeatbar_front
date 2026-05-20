// User & Auth Types
export enum Role {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
}

export enum UserType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY',
}

export enum UserVerificationLevel {
  LEVEL_1_LOGGED_IN = 'LEVEL_1_LOGGED_IN',
  LEVEL_2_PROFILE_COMPLETED = 'LEVEL_2_PROFILE_COMPLETED',
  LEVEL_3_DOCUMENTS_UPLOADED = 'LEVEL_3_DOCUMENTS_UPLOADED',
}

export enum Permission {
  PRODUCT_CREATE = 'product:create',
  PRODUCT_UPDATE = 'product:update',
  PRODUCT_DELETE = 'product:delete',
  PRODUCT_VIEW = 'product:view',
  ORDER_VIEW = 'order:view',
  ORDER_MANAGE = 'order:manage',
}

export interface User {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  userType: UserType;
  isProfileComplete: boolean;
  email?: string;
  name?: string;
  role?: Role;
  verificationLevel?: UserVerificationLevel;
  avatar?: string;
  avatarPath?: string | null;
  /** معرفی کوتاه عمومی (اختیاری؛ در پروفایل عمومی نمایش داده می‌شود) */
  description?: string | null;
  /** از `/users/me`: یا uuid یا `{ id, name }` */
  businessCategoryIds?: string[] | Array<{ id: string; name?: string | null }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  tempToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// OTP Auth
export type VerifyOtpResponse = OtpTokensResponse;

export interface CompleteProfilePayload {
  firstName: string;
  lastName: string;
  province: string;
  city: string;
  userType: UserType;
  companyName?: string;
  role?: string;
  /** اختیاری؛ برای احراز سطح ۲ الزام نیست */
  description?: string;
}

export interface OtpTokensResponse {
  accessToken: string;
  refreshToken: string;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images: string[];
  sellerId: string;
  createdAt: string;
  updatedAt: string;
}

// Cart Types
export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  price: number;
}

export interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Order Types
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shippingAddress: Address;
  billingAddress: Address;
  createdAt: string;
  updatedAt: string;
}

// UI Types
export interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  modals: {
    [key: string]: boolean;
  };
}

// API Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]> | string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** متای صفحه‌بندی `GET /api/listings` (کاتالوگ عمومی) */
export interface PublicListingsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// Form Types
export interface ProductForm {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images?: string[];
}

// Listing Types
export type ListingType = 'BUY' | 'SELL';

/** واحد اندازه‌گیری مقدار آگهی: تن، کیلوگرم، عدد */
export enum ListingQuantityUnit {
  TON = 'TON',
  KILOGRAM = 'KILOGRAM',
  NUMBER = 'NUMBER',
}

/** نرمال‌سازی مقدار واحد از API (شامل مقادیر قدیمی مثل ton، kg، count) */
export function parseListingQuantityUnit(value: string | null | undefined): ListingQuantityUnit {
  const v = String(value ?? '')
    .trim()
    .toUpperCase();
  if (v === ListingQuantityUnit.KILOGRAM || v === 'KG') return ListingQuantityUnit.KILOGRAM;
  if (v === ListingQuantityUnit.NUMBER || v === 'COUNT') return ListingQuantityUnit.NUMBER;
  if (v === ListingQuantityUnit.TON) return ListingQuantityUnit.TON;
  const lower = String(value ?? '')
    .trim()
    .toLowerCase();
  if (lower === 'kg' || lower === 'kilogram') return ListingQuantityUnit.KILOGRAM;
  if (lower === 'count') return ListingQuantityUnit.NUMBER;
  if (lower === 'ton') return ListingQuantityUnit.TON;
  return ListingQuantityUnit.TON;
}

export type ListingPriceType = 'FIXED' | 'NEGOTIABLE' | 'BARTER';
export type ListingPriceUnit =
  | 'TOMAN_PER_KILOGRAM'
  | 'TOMAN_PER_TON'
  | 'DOLLAR_PER_TON'
  | 'EURO_PER_TON'
  | 'TOMAN_PER_NUMBER'
  | 'DOLLAR_PER_NUMBER'
  | 'EURO_PER_NUMBER';
export type ListingStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type CategoryAttributeType = 'TEXT' | 'NUMBER' | 'SELECT' | 'BOOLEAN';

export interface ClientCategory {
  id: string;
  name: string;
  imagePath: string | null;
  isActive: boolean;
  parentName: string | null;
  parentId?: string | null;
  children: ClientCategory[];
}

export interface CategoryAttributeOption {
  id: string;
  value: string;
  label: string;
}

export interface CategoryAttribute {
  id: string;
  categoryId: string;
  name: string;
  key: string;
  type: CategoryAttributeType;
  isRequired: boolean;
  isFilterable: boolean;
  order: number;
  options: CategoryAttributeOption[];
}

export interface ListingAttributeInput {
  attributeId: string;
  valueText?: string;
  valueNumber?: number;
  valueBoolean?: boolean;
}

export interface CreateListingPayload {
  title: string;
  type: ListingType;
  categoryId: string;
  quantity: number;
  unit: ListingQuantityUnit;
  description?: string;
  province: string;
  city: string;
  priceType: ListingPriceType;
  priceAmount: number | null;
  priceUnit: ListingPriceUnit | null;
  currency: string;
  attributes: ListingAttributeInput[];
  isActive?: boolean;
}

export interface CreateListingFormDataPayload {
  title: string;
  type: ListingType;
  categoryId: string;
  quantity: number;
  unit: ListingQuantityUnit;
  description?: string;
  province: string;
  city: string;
  priceType: ListingPriceType;
  priceAmount: number | null;
  priceUnit: ListingPriceUnit | null;
  currency?: string;
  attributes?: ListingAttributeInput[];
  images?: File[];
  isActive?: boolean;
}

/** ویرایش آگهی با همان ساختار فرم ثبت (multipart)؛ فایل‌های جدید در `images` */
export interface UpdateListingFormDataPayload extends CreateListingFormDataPayload {
  /** شناسهٔ رسانه‌های قبلی که کاربر حذف کرده */
  removedMediaIds?: string[];
}

export interface ListingFile {
  id: string;
  originalName?: string;
  fileName?: string;
  diskPath?: string;
  bucket?: string;
  publicPath: string;
  mimeType: string;
  size: number | string;
}

export interface ListingMedia {
  id: string;
  listingId: string;
  createdAt?: string;
  updatedAt?: string;
  fileId?: string;
  mediaType: 'IMAGE' | 'VIDEO';
  isPrimary: boolean;
  order: number | null;
  file?: ListingFile;
  publicPath?: string;
  /** بعضی پاسخ‌های API مثل imagePath */
  imagePath?: string | null;
}

export type SpecialBannerStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface SpecialBannerImage {
  id: string;
  publicPath: string;
}

export interface SpecialBanner {
  id: string;
  userId?: string;
  title: string;
  description?: string | null;
  status: SpecialBannerStatus;
  rejectReason?: string | null;
  startAt?: string | null;
  endAt?: string | null;
  isActive?: boolean;
  image?: SpecialBannerImage | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListingCategory {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  name: string;
  imageFileId?: string | null;
  isActive?: boolean;
  parentId?: string | null;
  parent?: ListingCategory | null;
  /** زنجیرهٔ والدها تا برگ — آرایهٔ `{ id, name }` یا رشتهٔ JSON */
  path?: Array<{ id?: string; name?: string }> | string | null;
}

export interface ListingAttribute {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  listingId: string;
  attributeId: string;
  attribute?: CategoryAttribute;
  optionId?: string | null;
  option?: CategoryAttributeOption | null;
  valueText?: string | null;
  valueNumber?: number | string | null;
  valueBoolean?: boolean | null;
  valueJson?: unknown;
}

/**
 * ثبت‌کنندهٔ آگهی در `GET /api/listings/:id` فقط وقتی هدر `Authorization: Bearer` معتبر ارسال شود.
 * بدون توکن، این فیلد در JSON نیست.
 */
export interface PublicListingOwner {
  id: string;
  createdAt: string;
  updatedAt: string;
  phone: string;
  email?: string | null;
  avatarFileId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  userType?: string | null;
  companyName?: string | null;
  companyNationalId?: string | null;
  role?: string | null;
  marketSide?: string | null;
  isVerified?: boolean;
  isActive?: boolean;
  isBanned?: boolean;
  systemRole?: string | null;
  permissions?: unknown;
  province?: string | null;
  city?: string | null;
  lastLoginAt?: string | null;
  lastLoginIp?: string | null;
  deletedAt?: string | null;
}

export interface Listing {
  id: string;
  title: string;
  type: ListingType;
  status: ListingStatus;
  ownerId?: string;
  /** فقط با Bearer معتبر در جزئیات عمومی آگهی */
  owner?: PublicListingOwner | null;
  categoryId: string;
  category?: ListingCategory | null;
  quantity: string;
  unit: ListingQuantityUnit;
  description?: string | null;
  province: string;
  city: string;
  /** نام نمایشی استان (در صورت ارسال از API) */
  provinceName?: string | null;
  /** نام نمایشی شهر (در صورت ارسال از API) */
  cityName?: string | null;
  priceType: ListingPriceType;
  priceAmount: number | string | null;
  priceUnit?: ListingPriceUnit | null;
  currency: string;
  media?: ListingMedia[];
  attributes?: ListingAttribute[];
  /** نمایش/فعال بودن آگهی برای کاربر (در پاسخ و ویرایش) */
  isActive?: boolean;
  isFeatured?: boolean;
  viewsCount?: number;
  contactsCount?: number;
  sortScore?: number;
  publishedAt?: string | null;
  expiresAt?: string | null;
  /** از API وقتی آگهی تاییدشده منقضی شده باشد */
  isExpired?: boolean;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  reviewedByAdminId?: string | null;
  /** امتیاز تطابق آگهی با جستجوی پیشرفته */
  matchScore?: number;
  /** درصد تطابق آگهی با جستجوی پیشرفته (۰-۱۰۰) */
  matchPercent?: number;
  createdAt: string;
  updatedAt: string;
}
