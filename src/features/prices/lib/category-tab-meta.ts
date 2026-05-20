import type { PublicPriceCategoryTable } from '@/lib/public-prices-fetch';
import { Cpu, Hammer, type LucideIcon, Package } from 'lucide-react';

export type PriceCategoryTabMeta = {
  icon: LucideIcon;
  showHotBadge: boolean;
};

function normalizeCategoryName(name: string): string {
  return name.replace(/\s+/g, '').toLowerCase();
}

export function getCategoryTabMeta(categoryName: string): PriceCategoryTabMeta {
  const normalized = normalizeCategoryName(categoryName);

  if (normalized.includes('فلزی') && !normalized.includes('غیر')) {
    return { icon: Hammer, showHotBadge: true };
  }
  if (
    normalized.includes('الکتریکی') ||
    normalized.includes('الکریکی') ||
    normalized.includes('الکترونیکی')
  ) {
    return { icon: Cpu, showHotBadge: false };
  }
  if (
    normalized.includes('غیرفلزی') ||
    (normalized.includes('غیر') && normalized.includes('فلزی'))
  ) {
    return { icon: Package, showHotBadge: false };
  }

  return { icon: Package, showHotBadge: false };
}

export function resolveInitialCategoryId(
  groups: PublicPriceCategoryTable[],
  preferredCategoryId?: string
): string | null {
  if (!groups.length) return null;
  if (preferredCategoryId) {
    const match = groups.find((g) => g.categoryId === preferredCategoryId);
    if (match) return match.categoryId;
  }
  return groups[0]?.categoryId ?? null;
}
