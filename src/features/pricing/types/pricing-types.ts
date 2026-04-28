export type PriceStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface PriceTableQuery {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: 'name' | 'category' | 'price' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  status?: PriceStatus | 'ALL';
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface PriceItemDto {
  id: string;
  name: string;
  category: string;
  status: PriceStatus;
  price: number;
  currency: string;
  unit: string;
  updatedAt: string;
  createdAt: string;
}

export interface PriceItem {
  id: string;
  name: string;
  category: string;
  status: PriceStatus;
  amount: number;
  currency: string;
  unit: string;
  updatedAt: string;
  createdAt: string;
}

export interface PriceTableResponseDto {
  data?: PriceItemDto[];
  items?: PriceItemDto[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
}

export interface PriceTableResponse {
  items: PriceItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UpsertPricePayload {
  name: string;
  category: string;
  status: PriceStatus;
  price: number;
  currency: string;
  unit: string;
}

export interface PriceHistoryItem {
  id: string;
  priceId: string;
  oldValue: number;
  newValue: number;
  changedBy: string;
  changedAt: string;
}

export interface PriceHistoryResponseDto {
  data?: PriceHistoryItem[];
  history?: PriceHistoryItem[];
}
