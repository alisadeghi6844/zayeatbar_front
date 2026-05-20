import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidNationalCode(value: string): boolean {
  if (!/^\d{10}$/.test(value)) return false;
  const check = Number.parseInt(value[9], 10);
  const sum = Array.from({ length: 9 }, (_, i) => Number.parseInt(value[i], 10) * (10 - i)).reduce(
    (a, b) => a + b,
    0
  );
  const remainder = sum % 11;
  if (remainder < 2) return check === remainder;
  return check === 11 - remainder;
}

export function normalizeLocalizedDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1728))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1584));
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export {
  formatRemainingUntilExpiry,
  getListingExpiryDisplay,
  type ListingExpiryDisplay,
} from './listing-expiry';

export { resolveListingMediaPath } from './listing-media-path';
export {
  parseApiDate,
  parseCivilIsoDateLabel,
  formatFaChartDateLabelInIran,
  formatFaChartYearMonthInIran,
  formatFaDateInIran,
  formatFaDateTimeInIran,
  formatFaMonthYearInIran,
  formatFaPersianMonthYearInIran,
} from './date-time';

export {
  parseMyListingsCreatedAtSort,
  toggleMyListingsCreatedAtSort,
} from './my-listings-sort';
