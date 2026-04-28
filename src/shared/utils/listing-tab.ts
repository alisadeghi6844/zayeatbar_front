import type { ListingStatus, ListingType } from '@/types';

export type ListingTabKey = 'all' | 'pending' | 'approved' | 'rejected' | 'active' | 'expired';

export type MyListingsQueryFilters = {
  type?: ListingType;
  status?: ListingStatus;
  expired?: boolean;
  isActive?: boolean;
};

/** از `tab` یا برای سازگاری با لینک‌های قدیمی از `status`؛ بدون تب معتبر → `all` */
export function parseListingTab(searchParams: URLSearchParams): ListingTabKey {
  const tab = searchParams.get('tab');
  if (
    tab === 'all' ||
    tab === 'pending' ||
    tab === 'approved' ||
    tab === 'rejected' ||
    tab === 'active' ||
    tab === 'expired'
  ) {
    return tab;
  }
  const status = searchParams.get('status');
  if (status === 'REJECTED') return 'rejected';
  if (status === 'APPROVED') return 'approved';
  return 'all';
}

export function tabToMyListingsFilters(
  type: ListingType,
  tab: ListingTabKey
): MyListingsQueryFilters {
  switch (tab) {
    case 'all':
      return { type };
    case 'pending':
      return { type, status: 'PENDING' };
    case 'approved':
      return { type, status: 'APPROVED' };
    case 'rejected':
      return { type, status: 'REJECTED' };
    case 'active':
      return { type, status: 'APPROVED', expired: false, isActive: true };
    case 'expired':
      return { type, expired: true };
    default:
      return { type };
  }
}
