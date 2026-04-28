import type {
  PriceHistoryItem,
  PriceItem,
  PriceTableQuery,
  PriceTableResponse,
  UpsertPricePayload,
} from '@/features/pricing/types';
import { ApiHandler } from '@/lib/axios';
import { mapPriceItem, mapPriceTableResponse } from './pricing-mappers';

function toQueryString(query: PriceTableQuery): string {
  const params = new URLSearchParams();
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  if (query.search?.trim()) params.set('search', query.search.trim());
  if (query.sortBy) params.set('sortBy', query.sortBy);
  if (query.sortOrder) params.set('sortOrder', query.sortOrder);
  if (query.status && query.status !== 'ALL') params.set('status', query.status);
  if (query.category?.trim()) params.set('category', query.category.trim());
  if (typeof query.minPrice === 'number') params.set('minPrice', String(query.minPrice));
  if (typeof query.maxPrice === 'number') params.set('maxPrice', String(query.maxPrice));
  const value = params.toString();
  return value ? `?${value}` : '';
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function extractPriceItem(payload: unknown): PriceItem {
  const root = asRecord(payload);
  const data = root.data && typeof root.data === 'object' ? asRecord(root.data) : root;
  return mapPriceItem(data as never);
}

export const PricingApi = {
  getTable: async (query: PriceTableQuery): Promise<PriceTableResponse> => {
    const response = await ApiHandler.get<unknown>(`/prices${toQueryString(query)}`);
    return mapPriceTableResponse(response);
  },

  getById: async (id: string): Promise<PriceItem> => {
    const response = await ApiHandler.get<unknown>(`/prices/${id}`);
    return extractPriceItem(response);
  },

  create: async (payload: UpsertPricePayload): Promise<PriceItem> => {
    const response = await ApiHandler.post<unknown>('/prices', payload);
    return extractPriceItem(response);
  },

  update: async (id: string, payload: UpsertPricePayload): Promise<PriceItem> => {
    const response = await ApiHandler.put<unknown>(`/prices/${id}`, payload);
    return extractPriceItem(response);
  },

  remove: async (id: string): Promise<void> => {
    await ApiHandler.delete(`/prices/${id}`);
  },

  getHistory: async (id: string): Promise<PriceHistoryItem[]> => {
    const response = await ApiHandler.get<unknown>(`/prices/${id}/history`);
    const root = asRecord(response);
    const data = root.data && typeof root.data === 'object' ? asRecord(root.data) : root;
    const rows =
      (data.data as PriceHistoryItem[] | undefined) ??
      (data.history as PriceHistoryItem[] | undefined);
    return Array.isArray(rows) ? rows : [];
  },
};
