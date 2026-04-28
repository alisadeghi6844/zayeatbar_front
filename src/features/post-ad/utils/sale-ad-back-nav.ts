import { dashboardListingsPath } from '@/features/post-ad/utils/listing-ad-routes';
import type { ListingType } from '@/types';

/** لینک بازگشت در هدر و دکمهٔ «بازگشت» فرم ثبت/ویرایش — همیشه به همان لیست آگهی‌های من (خرید یا فروش) */
export function getListingAdFormBackNav(listingType: ListingType): { href: string; label: string } {
  return {
    href: dashboardListingsPath(listingType),
    label: 'بازگشت به صفحه قبل',
  };
}
