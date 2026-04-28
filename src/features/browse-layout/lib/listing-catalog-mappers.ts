import { config } from '@/config';
import type { BrowseListingKind } from '@/features/browse-layout/components/browse-listing-card';
import { listingPriceUnitLabelFa } from '@/shared/constants/sale-ad';
import type {
  Listing,
  ListingMedia,
  ListingPriceUnit,
  ListingQuantityUnit,
  ListingType,
} from '@/types';
import { parseListingQuantityUnit } from '@/types';

function quantityUnitLabelFa(unit: ListingQuantityUnit): string {
  switch (unit) {
    case 'TON':
      return 'تن';
    case 'KILOGRAM':
      return 'کیلوگرم';
    case 'NUMBER':
      return 'عدد';
    default:
      return '';
  }
}

export function formatListingRelativeTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'همین الان';
  if (minutes < 60) return `${minutes.toLocaleString('fa-IR')} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours.toLocaleString('fa-IR')} ساعت پیش`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `${days.toLocaleString('fa-IR')} روز پیش`;
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(d);
}

function parseListingPriceUnit(raw: Listing['priceUnit']): ListingPriceUnit | undefined {
  const v = String(raw ?? '')
    .trim()
    .toUpperCase();
  if (
    v === 'TOMAN_PER_KILOGRAM' ||
    v === 'TOMAN_PER_TON' ||
    v === 'DOLLAR_PER_TON' ||
    v === 'EURO_PER_TON' ||
    v === 'TOMAN_PER_NUMBER' ||
    v === 'DOLLAR_PER_NUMBER' ||
    v === 'EURO_PER_NUMBER'
  ) {
    return v as ListingPriceUnit;
  }
  return undefined;
}

function fixedPriceCurrencyWord(unit: ListingPriceUnit | undefined): string {
  if (unit === 'DOLLAR_PER_TON' || unit === 'DOLLAR_PER_NUMBER') return 'دلار';
  if (unit === 'EURO_PER_TON' || unit === 'EURO_PER_NUMBER') return 'یورو';
  return 'تومان';
}

export function formatListingPriceParts(listing: Listing): { main: string; unitSuffix?: string } {
  if (listing.priceType === 'NEGOTIABLE') return { main: 'توافقی' };
  if (listing.priceType === 'BARTER') return { main: 'معاوضه' };
  const n = listing.priceAmount != null ? Number(listing.priceAmount) : Number.NaN;
  if (!Number.isFinite(n)) return { main: '—' };

  const priceUnit = parseListingPriceUnit(listing.priceUnit);
  const qtyUnit = parseListingQuantityUnit(String(listing.unit));

  /** مبلغ + برچسب واحد قیمت (با توجه به واحد مقدار آگهی برای «عدد») */
  if (listing.priceType === 'FIXED' && priceUnit) {
    return {
      main: n.toLocaleString('fa-IR'),
      unitSuffix: listingPriceUnitLabelFa(priceUnit, qtyUnit),
    };
  }

  const currency = fixedPriceCurrencyWord(priceUnit);
  const main = `${n.toLocaleString('fa-IR')} ${currency}`;
  return { main };
}

export function formatListingPriceLine(listing: Listing): string {
  const { main, unitSuffix } = formatListingPriceParts(listing);
  return unitSuffix ? `${main}\u00A0·\u00A0${unitSuffix}` : main;
}

export function listingTypeToCard(type: ListingType): {
  badgeLabel: string;
  listingKind: BrowseListingKind;
} {
  if (type === 'BUY') return { badgeLabel: 'درخواست خرید', listingKind: 'buy' };
  return { badgeLabel: 'فروش', listingKind: 'sale' };
}

export function listingSubtitle(listing: Listing): string | undefined {
  const unit = parseListingQuantityUnit(String(listing.unit));
  const qty = String(listing.quantity ?? '').trim();
  const u = quantityUnitLabelFa(unit);
  const weightLine = !qty ? undefined : u ? `${qty} ${u}` : qty;

  const categoryName = listing.category?.name?.trim();

  if (categoryName && weightLine) return `${categoryName} · ${weightLine}`;
  if (categoryName) return categoryName;
  return weightLine;
}

function listingFirstImagePublicPath(media: ListingMedia): string | null {
  const fromFile = media.file?.publicPath?.trim();
  if (fromFile) return fromFile;
  const fromMedia = typeof media.publicPath === 'string' ? media.publicPath.trim() : '';
  return fromMedia || null;
}

/** ریشهٔ بک‌اند برای فایل استاتیک: `NEXT_PUBLIC_API_URL` بدون `/api` و بدون اسلش انتهایی */
export function listingBackendBaseUrl(): string {
  const raw = config.api.baseUrl.trim();
  const withoutApi = raw.replace(/\/api\/?$/i, '');
  return withoutApi.replace(/\/$/, '');
}

/**
 * URL نهایی تصویر/فایل: `listingBackendBaseUrl() + publicPath`
 * (مثلاً `http://localhost:4000` + `/uploads/listing-images/...`)
 */
export function listingAbsolutePublicFileUrl(publicPath: string): string {
  const p = publicPath.trim();
  if (!p) return listingBackendBaseUrl();
  if (p.startsWith('http://') || p.startsWith('https://')) return p;
  const path = p.startsWith('/') ? p : `/${p}`;
  return `${listingBackendBaseUrl()}${path}`;
}

/** تصویر پیش‌فرض در `public/` وقتی آگهی تصویر ندارد یا مسیر معتبر نیست. */
export const LISTING_DEFAULT_IMAGE_PATH = '/images/images.jpg';

/** فقط اولین تصویر (بر اساس `order`)؛ آدرس از `file.publicPath` / `publicPath` + پایهٔ بک‌اند؛ در غیر این صورت `LISTING_DEFAULT_IMAGE_PATH`. */
export function listingPrimaryImageUrl(listing: Listing): string {
  const images = (listing.media ?? []).filter((m) => m.mediaType === 'IMAGE');
  if (images.length === 0) return LISTING_DEFAULT_IMAGE_PATH;
  const first = [...images].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))[0];
  const raw = listingFirstImagePublicPath(first);
  if (!raw) return LISTING_DEFAULT_IMAGE_PATH;
  return listingAbsolutePublicFileUrl(raw);
}

export function listingLocationLine(listing: Listing): string {
  const city = listing.cityName?.trim() || '';
  const province = listing.provinceName?.trim() || '';
  if (city && province) return `${city}، ${province}`;
  if (city) return city;
  if (province) return province;
  const cityId = listing.city?.trim() || '';
  const provinceId = listing.province?.trim() || '';
  if (cityId && provinceId) return `${cityId}، ${provinceId}`;
  return cityId || provinceId || '—';
}
