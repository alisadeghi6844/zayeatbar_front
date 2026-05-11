import { ApiHandler } from '@/lib/axios';

export type SpecialBannerStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type SpecialBannerImage = {
  id: string;
  publicPath: string;
};

export type SpecialBanner = {
  id: string;
  userId?: string;
  title: string;
  description?: string | null;
  status: SpecialBannerStatus;
  rejectReason?: string | null;
  startAt?: string | null;
  endAt?: string | null;
  isActive?: boolean;
  image?: SpecialBannerImage | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateSpecialBannerPayload = {
  title: string;
  description?: string;
  image: File;
};

type BannerDataEnvelope = {
  data?: unknown;
};

function readBannerArray(raw: unknown): SpecialBanner[] {
  if (Array.isArray(raw)) return raw as SpecialBanner[];
  if (raw && typeof raw === 'object') {
    const data = (raw as BannerDataEnvelope).data;
    if (Array.isArray(data)) return data as SpecialBanner[];
  }
  return [];
}

export const SpecialBannerService = {
  async create(payload: CreateSpecialBannerPayload): Promise<SpecialBanner> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('description', payload.description ?? '');
    formData.append('image', payload.image);
    return ApiHandler.post<SpecialBanner>('/special-banners', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async my(): Promise<SpecialBanner[]> {
    const raw = await ApiHandler.get<unknown>('/special-banners/my');
    return readBannerArray(raw);
  },

  async active(): Promise<SpecialBanner[]> {
    const raw = await ApiHandler.get<unknown>('/special-banners/active');
    return readBannerArray(raw);
  },
};
