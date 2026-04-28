import { ROUTES } from '@/constants';
import type { ListingType } from '@/types';

export function postAdFlowPath(type: ListingType) {
  return type === 'SELL' ? ROUTES.POST_AD_SALE : ROUTES.POST_AD_BUY;
}

export function postAdFinalizePath(type: ListingType) {
  return type === 'SELL' ? ROUTES.POST_AD_SALE_FINALIZE : ROUTES.POST_AD_BUY_FINALIZE;
}

export function dashboardListingsPath(type: ListingType) {
  return `${ROUTES.DASHBOARD_LISTINGS}/${type === 'SELL' ? 'sell' : 'buy'}`;
}
