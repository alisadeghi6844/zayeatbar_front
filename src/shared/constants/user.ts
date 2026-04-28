import type { SelectOption } from '@/shared/ui/select';
import { UserType } from '@/types';

export const USER_TYPE_OPTIONS: SelectOption<UserType>[] = [
  { value: UserType.INDIVIDUAL, label: 'شخص حقیقی' },
  { value: UserType.COMPANY, label: 'شخص حقوقی / شرکت' },
];

export const MARKET_SIDE_OPTIONS: SelectOption<'BUYER' | 'SELLER' | 'BOTH'>[] = [
  { value: 'BUYER', label: 'خریدار' },
  { value: 'SELLER', label: 'فروشنده' },
  { value: 'BOTH', label: 'هردو' },
];
