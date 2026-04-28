import type { PriceItem, PriceTableResponse } from '@/features/pricing/types';

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

export function mapPriceItem(payload: unknown): PriceItem {
  const dto = asRecord(payload);
  return {
    id: String(dto.id ?? ''),
    name: String(dto.name ?? ''),
    category: String(dto.category ?? ''),
    status: (dto.status as PriceItem['status']) ?? 'ACTIVE',
    amount: toNumber(dto.price),
    currency: String(dto.currency ?? 'IRR'),
    unit: String(dto.unit ?? 'kg'),
    updatedAt: String(dto.updatedAt ?? new Date().toISOString()),
    createdAt: String(dto.createdAt ?? new Date().toISOString()),
  };
}

export function mapPriceTableResponse(payload: unknown): PriceTableResponse {
  const maybeRoot = asRecord(payload);
  const root =
    maybeRoot.data && typeof maybeRoot.data === 'object' ? asRecord(maybeRoot.data) : maybeRoot;
  const rowsRaw =
    (root.items as unknown[] | undefined) ?? (root.data as unknown[] | undefined) ?? [];
  const rows = rowsRaw.filter((row) => Boolean(row && typeof row === 'object'));
  const page = toNumber(root.page, 1);
  const pageSize = toNumber(root.pageSize, 10);
  const total = toNumber(root.total, rows.length);
  const totalPages = toNumber(root.totalPages, Math.max(1, Math.ceil(total / pageSize)));

  return {
    items: rows.map(mapPriceItem),
    total,
    page,
    pageSize,
    totalPages,
  };
}
