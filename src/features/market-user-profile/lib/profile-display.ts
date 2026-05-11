import type { PublicMarketUserProfile } from '@/lib/public-market-users-fetch';

export function marketProfileDisplayName(user: PublicMarketUserProfile): string {
  const companyName = user.companyName?.trim();
  if (companyName) return companyName;
  const full = `${user.firstName?.trim() ?? ''} ${user.lastName?.trim() ?? ''}`.trim();
  return full;
}

/** حقوقی/حقیقی و در صورت شرکت؛ بدون نقش بازار (نقش بازار با Badge کنار احراز) */
export function marketProfileEntityLine(user: PublicMarketUserProfile): string {
  const userTypeLabel = user.userType === 'COMPANY' ? 'حقوقی' : 'حقیقی';
  const role = user.role?.trim();
  if (user.userType === 'COMPANY' && role) return `${userTypeLabel} · ${role}`;
  return userTypeLabel;
}

export function marketProfileSubtitle(user: PublicMarketUserProfile): string {
  return marketProfileEntityLine(user);
}

/** متن فارسی نقش بازار برای Badge */
export function marketProfileMarketSideBadge(
  marketSide?: string | null
): { label: string; className: string } | null {
  const ms = String(marketSide ?? '')
    .trim()
    .toUpperCase();
  if (ms === 'BOTH') {
    return {
      label: 'خریدار و فروشنده',
      className:
        'border-border/80 rounded-full border bg-violet-500/12 px-3 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300',
    };
  }
  if (ms === 'BUYER') {
    return {
      label: 'خریدار',
      className:
        'border-border/80 rounded-full border bg-sky-500/12 px-3 py-1.5 text-xs font-bold text-sky-800 dark:text-sky-300',
    };
  }
  if (ms === 'SELLER') {
    return {
      label: 'فروشنده',
      className:
        'border-primary/25 rounded-full border bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary',
    };
  }
  return null;
}

export function marketProfileLocationLine(user: PublicMarketUserProfile): string {
  const city = user.cityName?.trim() || user.city?.trim();
  const province = user.provinceName?.trim() || user.province?.trim();
  if (city && province) return `${city}، ${province}`;
  return city ?? province ?? '—';
}

export function formatMarketUserJoinMonthYear(createdAt?: string): string {
  if (!createdAt?.trim()) return '—';
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' }).format(d);
}
