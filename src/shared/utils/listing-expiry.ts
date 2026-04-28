import type { Listing } from '@/types';

function faInt(n: number): string {
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(n);
}

/** زمان باقی‌مانده تا `expiresAt` به فارسی، مثلا «۶ روز و ۴ ساعت و ۵ دقیقه». */
export function formatRemainingUntilExpiry(ms: number): string {
  if (ms <= 0) return '';
  if (ms < 60_000) return 'کمتر از یک دقیقه';

  const totalMins = Math.floor(ms / 60_000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const minutes = totalMins % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${faInt(days)} روز`);
  if (hours > 0) parts.push(`${faInt(hours)} ساعت`);
  if (minutes > 0) parts.push(`${faInt(minutes)} دقیقه`);
  return parts.join(' و ');
}

export type ListingExpiryDisplay =
  | { kind: 'na' }
  | { kind: 'expired'; label: string }
  | { kind: 'remaining'; label: string };

/**
 * فقط برای آگهی‌های تاییدشده با `expiresAt` معتبر معنی دارد.
 * منقضی: `isExpired === true` یا زمان `expiresAt` گذشته باشد.
 */
export function getListingExpiryDisplay(
  listing: Pick<Listing, 'status' | 'expiresAt' | 'isExpired'>,
  now = Date.now()
): ListingExpiryDisplay {
  if (listing.status !== 'APPROVED') return { kind: 'na' };
  const raw = listing.expiresAt;
  if (!raw) return { kind: 'na' };

  const end = new Date(raw).getTime();
  if (Number.isNaN(end)) return { kind: 'na' };

  const expiredByFlag = listing.isExpired === true;
  const expiredByDate = end <= now;
  if (expiredByFlag || expiredByDate) {
    return { kind: 'expired', label: 'منقضی شده' };
  }

  return { kind: 'remaining', label: formatRemainingUntilExpiry(end - now) };
}
