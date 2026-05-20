import type { PublicListingOwner } from '@/types';
import { formatFaDateInIran } from '@/utils';

/** اولویت: نام شرکت (در صورت وجود) → نام و نام خانوادگی → موبایل */
export function listingOwnerDisplayName(
  owner: PublicListingOwner,
  isBuyerPosting?: boolean
): string {
  const company = owner.companyName?.trim();
  if (company) return company;

  const first = owner.firstName?.trim() || '';
  const last = owner.lastName?.trim() || '';
  const full = `${first} ${last}`.trim();
  if (full) return full;

  const phone = owner.phone?.trim();
  if (phone) return phone;
  return isBuyerPosting ? 'خریدار' : 'ثبت‌کننده';
}

/** برچسب «حقوقی / حقیقی» بر اساس `userType` و وجود نام شرکت */
export function listingOwnerEntityLabel(owner: PublicListingOwner): string {
  const ut = String(owner.userType ?? '').toUpperCase();
  if (ut === 'COMPANY' || Boolean(owner.companyName?.trim())) return 'حقوقی';
  return 'حقیقی';
}

export function listingOwnerMemberSinceLine(owner: PublicListingOwner): string {
  const formatted = formatFaDateInIran(owner.createdAt, '');
  if (!formatted) return 'عضویت در پلتفرم';
  return `عضویت: از ${formatted}`;
}

/** شماره برای `tel:` — فقط ارقام و ابتدای + */
export function listingOwnerTelHref(phone: string): string {
  const trimmed = phone.trim();
  if (!trimmed) return '#';
  const normalized = trimmed.replace(/[^\d+]/g, '');
  return `tel:${normalized}`;
}
