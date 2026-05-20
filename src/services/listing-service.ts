import { ApiHandler } from '@/lib/axios';
import { unwrapPublicListingsResponse } from '@/lib/public-listings-fetch';
import type {
  CategoryAttribute,
  ClientCategory,
  CreateListingFormDataPayload,
  CreateListingPayload,
  Listing,
  ListingAttributeInput,
  ListingMedia,
  ListingStatus,
  ListingType,
  PublicListingsMeta,
  UpdateListingFormDataPayload,
} from '@/types';

type StandardResponse<T> = {
  success: boolean;
  data: T;
  timestamp?: string;
};

type ListingCollectionResponse =
  | Listing[]
  | {
      items?: Listing[];
      listings?: Listing[];
      data?: Listing[];
    }
  | StandardResponse<Listing[]>;

function unwrapListingResponse(payload: unknown): Listing {
  if (payload && typeof payload === 'object' && 'data' in payload && 'success' in payload) {
    const r = payload as StandardResponse<Listing>;
    return r.data;
  }
  return payload as Listing;
}

export type ListingMediaType = 'IMAGE' | 'VIDEO';

export interface ListingFilters {
  type?: ListingType;
  categoryId?: string;
  province?: string;
  city?: string;
  status?: ListingStatus;
  priceType?: 'FIXED' | 'NEGOTIABLE' | 'BARTER';
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: 'NEWEST' | 'OLDEST' | 'PRICE_DESC' | 'PRICE_ASC';
}

export const ListingService = {
  async getClientCategories(): Promise<ClientCategory[]> {
    const response = await ApiHandler.get<StandardResponse<ClientCategory[]>>('/client/categories');
    return response.data ?? [];
  },

  async getCategoryAttributes(categoryId: string): Promise<CategoryAttribute[]> {
    const response = await ApiHandler.get<StandardResponse<CategoryAttribute[]>>(
      `/client/categories/${categoryId}/attributes`
    );
    return response.data ?? [];
  },

  async createListing(payload: CreateListingFormDataPayload): Promise<Listing> {
    const formData = new FormData();

    formData.append('title', payload.title);
    formData.append('type', payload.type);
    formData.append('categoryId', payload.categoryId);
    formData.append('quantity', String(payload.quantity));
    formData.append('unit', payload.unit);
    if (payload.description) formData.append('description', payload.description);
    formData.append('province', payload.province);
    formData.append('city', payload.city);
    formData.append('priceType', payload.priceType);
    if (payload.priceAmount !== null) formData.append('priceAmount', String(payload.priceAmount));
    if (payload.priceUnit) formData.append('priceUnit', payload.priceUnit);
    formData.append('currency', payload.currency || 'IRR');
    if (payload.attributes && payload.attributes.length > 0) {
      formData.append('attributes', JSON.stringify(payload.attributes));
    }
    if (payload.images?.length) {
      for (const image of payload.images) {
        formData.append('images', image);
      }
    }
    if (typeof payload.isActive === 'boolean') {
      formData.append('isActive', String(payload.isActive));
    }

    return ApiHandler.post<Listing>('/listings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** ویرایش آگهی با multipart مثل ثبت؛ فایل‌ها و فیلدها در یک درخواست */
  async updateListingWithFormData(
    id: string,
    payload: UpdateListingFormDataPayload
  ): Promise<Listing> {
    const formData = new FormData();

    formData.append('title', payload.title);
    formData.append('type', payload.type);
    formData.append('categoryId', payload.categoryId);
    formData.append('quantity', String(payload.quantity));
    formData.append('unit', payload.unit);
    if (payload.description) formData.append('description', payload.description);
    formData.append('province', payload.province);
    formData.append('city', payload.city);
    formData.append('priceType', payload.priceType);
    if (payload.priceAmount !== null) formData.append('priceAmount', String(payload.priceAmount));
    if (payload.priceUnit) formData.append('priceUnit', payload.priceUnit);
    formData.append('currency', payload.currency || 'IRR');
    if (payload.attributes && payload.attributes.length > 0) {
      formData.append('attributes', JSON.stringify(payload.attributes));
    }
    if (payload.images?.length) {
      for (const image of payload.images) {
        formData.append('images', image);
      }
    }
    if (typeof payload.isActive === 'boolean') {
      formData.append('isActive', String(payload.isActive));
    }
    if (payload.removedMediaIds?.length) {
      formData.append('removedMediaIds', JSON.stringify(payload.removedMediaIds));
    }

    return ApiHandler.patch<Listing>(`/listings/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async updateListing(
    id: string,
    payload: Partial<CreateListingPayload> & { status?: ListingStatus; isActive?: boolean }
  ): Promise<Listing> {
    return ApiHandler.patch<Listing>(`/listings/${id}`, payload);
  },

  async setListingAttributes(
    id: string,
    attributes: ListingAttributeInput[]
  ): Promise<{ listingId: string; attributesCount: number }> {
    return ApiHandler.put(`/listings/${id}/attributes`, { attributes });
  },

  async uploadListingMedia(
    listingId: string,
    file: File,
    mediaType: ListingMediaType,
    isPrimary?: boolean,
    order?: number
  ): Promise<ListingMedia> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('mediaType', mediaType);
    if (typeof isPrimary === 'boolean') formData.append('isPrimary', String(isPrimary));
    if (typeof order === 'number') formData.append('order', String(order));

    return ApiHandler.post(`/listings/${listingId}/media`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async setPrimaryMedia(listingId: string, mediaId: string): Promise<{ success: boolean }> {
    return ApiHandler.patch(`/listings/${listingId}/media/${mediaId}/primary`);
  },

  async deleteMedia(listingId: string, mediaId: string): Promise<void> {
    await ApiHandler.delete(`/listings/${listingId}/media/${mediaId}`);
  },

  async submitListing(listingId: string): Promise<{ id: string; status: string }> {
    return ApiHandler.post(`/listings/${listingId}/submit`);
  },

  async getListingById(id: string): Promise<Listing> {
    const raw = await ApiHandler.get<unknown>(`/listings/${id}`);
    return unwrapListingResponse(raw);
  },

  /** آگهی متعلق به کاربر جاری — برای ویرایش (با رفرش هم پایدار می‌ماند با listingId در URL) */
  async getMyListingById(id: string): Promise<Listing> {
    const raw = await ApiHandler.get<unknown>(`/listings/my/${id}`);
    return unwrapListingResponse(raw);
  },

  async getListings(filters?: ListingFilters): Promise<unknown> {
    const params = new URLSearchParams();
    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null && value !== '') {
          params.set(key, String(value));
        }
      }
    }
    const query = params.toString();
    return ApiHandler.get(`/listings${query ? `?${query}` : ''}`);
  },

  /** کاتالوگ عمومی با query string کامل (شامل page، limit) — برای کلاینت */
  async getPublicListingsPage(params: URLSearchParams): Promise<{
    listings: Listing[];
    meta: PublicListingsMeta;
  }> {
    const limitRaw = params.get('limit');
    const fallbackLimit = limitRaw ? Number.parseInt(limitRaw, 10) || 18 : 18;
    const raw = await ApiHandler.get<unknown>(`/listings?${params.toString()}`);
    return unwrapPublicListingsResponse(raw, fallbackLimit);
  },

  async getMyListings(
    filters?: Pick<ListingFilters, 'type' | 'status'> & {
      expired?: boolean;
      isActive?: boolean;
      title?: string;
      categoryId?: string;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    }
  ): Promise<Listing[]> {
    const params = new URLSearchParams();
    if (filters?.type) params.set('type', filters.type);
    if (filters?.status) params.set('status', filters.status);
    if (filters?.expired === true) params.set('expired', 'true');
    if (filters?.expired === false) params.set('expired', 'false');
    if (filters?.isActive === true) params.set('isActive', 'true');
    if (filters?.isActive === false) params.set('isActive', 'false');
    const titleQ = filters?.title?.trim();
    if (titleQ) params.set('title', titleQ);
    if (filters?.categoryId?.trim()) params.set('categoryId', filters.categoryId.trim());
    const sortBy = filters?.sortBy?.trim();
    if (sortBy) {
      params.set('sortBy', sortBy);
      const order = filters?.sortOrder === 'desc' ? 'desc' : 'asc';
      params.set('sortOrder', order);
    }
    if (filters?.page != null && filters.page > 0) params.set('page', String(filters.page));
    if (filters?.limit != null && filters.limit > 0) params.set('limit', String(filters.limit));

    const query = params.toString();
    const response = await ApiHandler.get<ListingCollectionResponse>(
      `/listings/my${query ? `?${query}` : ''}`
    );

    if (Array.isArray(response)) return response;
    if ('success' in response && Array.isArray(response.data)) return response.data;
    if ('items' in response && Array.isArray(response.items)) return response.items;
    if ('listings' in response && Array.isArray(response.listings)) return response.listings;
    if ('data' in response && Array.isArray(response.data)) return response.data;

    return [];
  },

  async deleteListing(id: string): Promise<{ success: boolean }> {
    return ApiHandler.delete(`/listings/${id}`);
  },

  async getSuggestions(query: string, limit = 8): Promise<string[]> {
    if (!query || query.trim().length < 1) return [];
    const safeLimit = Math.min(Math.max(Number(limit) || 8, 1), 20);
    const params = new URLSearchParams({ q: query.trim(), limit: String(safeLimit) });
    const response = await ApiHandler.get<StandardResponse<string[]> | string[]>(
      `/listings/suggestions?${params.toString()}`
    );

    if (Array.isArray(response)) return response;
    if (response && typeof response === 'object' && 'data' in response) {
      return response.data;
    }
    return [];
  },
};
