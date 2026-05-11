import { ApiHandler } from '@/lib/axios';
import {
  type PublicMarketUser,
  type PublicMarketUserProfile,
  type PublicMarketUsersMeta,
  debugLogMarketUserProfileResponse,
  debugLogMarketUsersResponse,
  parsePublicMarketUserProfileResponse,
  unwrapPublicMarketUsersResponse,
} from '@/lib/public-market-users-fetch';

export const UserCatalogService = {
  async getBuyersPage(params: URLSearchParams): Promise<{
    users: PublicMarketUser[];
    meta: PublicMarketUsersMeta;
  }> {
    const fallbackLimit = Number.parseInt(params.get('limit') ?? '', 10) || 10;
    const raw = await ApiHandler.get<unknown>(`/users/buyers?${params.toString()}`);
    const parsed = unwrapPublicMarketUsersResponse(raw, fallbackLimit);
    debugLogMarketUsersResponse('buyers', 'client-axios', raw, parsed, {
      url: `/users/buyers?${params.toString()}`,
    });
    return parsed;
  },

  async getPublicProfile(id: string): Promise<PublicMarketUserProfile | null> {
    const safeId = encodeURIComponent(id);
    try {
      const raw = await ApiHandler.get<unknown>(`/users/${safeId}/public`);
      const parsed = parsePublicMarketUserProfileResponse(raw);
      debugLogMarketUserProfileResponse(id, 'client-axios', raw, parsed, {
        url: `/users/${safeId}/public`,
      });
      return parsed;
    } catch {
      return null;
    }
  },

  async getSellersPage(params: URLSearchParams): Promise<{
    users: PublicMarketUser[];
    meta: PublicMarketUsersMeta;
  }> {
    const fallbackLimit = Number.parseInt(params.get('limit') ?? '', 10) || 10;
    const raw = await ApiHandler.get<unknown>(`/users/sellers?${params.toString()}`);
    const parsed = unwrapPublicMarketUsersResponse(raw, fallbackLimit);
    debugLogMarketUsersResponse('sellers', 'client-axios', raw, parsed, {
      url: `/users/sellers?${params.toString()}`,
    });
    return parsed;
  },
};
