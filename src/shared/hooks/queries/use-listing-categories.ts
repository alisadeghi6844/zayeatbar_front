import { QUERY_KEYS } from '@/constants';
import { ListingService } from '@/services/listing-service';
import type { ClientCategory } from '@/types';
import { useQuery } from '@tanstack/react-query';

export function useListingCategories() {
  return useQuery<ClientCategory[], Error>({
    queryKey: [QUERY_KEYS.LISTING_CATEGORIES],
    queryFn: () => ListingService.getClientCategories(),
    staleTime: Number.POSITIVE_INFINITY, // Categories are unlikely to change frequently
  });
}
