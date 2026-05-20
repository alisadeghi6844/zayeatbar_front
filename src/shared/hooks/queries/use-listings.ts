import { QUERY_KEYS } from '@/constants';
import { ListingService } from '@/services';
import type {
  CreateListingPayload,
  ListingAttributeInput,
  ListingStatus,
  ListingType,
  UpdateListingFormDataPayload,
} from '@/types';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useClientCategories = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.LISTING_CATEGORIES],
    queryFn: ListingService.getClientCategories,
    staleTime: 30 * 60 * 1000,
  });
};

export const useCategoryAttributes = (categoryId?: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.LISTING_CATEGORY_ATTRIBUTES, categoryId],
    queryFn: () => {
      if (!categoryId) throw new Error('categoryId is required');
      return ListingService.getCategoryAttributes(categoryId);
    },
    enabled: Boolean(categoryId),
    staleTime: 10 * 60 * 1000,
  });
};

export const useCreateListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ListingService.createListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
    },
  });
};

export const useSetListingAttributes = () => {
  return useMutation({
    mutationFn: ({
      listingId,
      attributes,
    }: { listingId: string; attributes: ListingAttributeInput[] }) =>
      ListingService.setListingAttributes(listingId, attributes),
  });
};

export const useUploadListingMedia = () => {
  return useMutation({
    mutationFn: ({
      listingId,
      file,
      mediaType,
      isPrimary,
      order,
    }: {
      listingId: string;
      file: File;
      mediaType: 'IMAGE' | 'VIDEO';
      isPrimary?: boolean;
      order?: number;
    }) => ListingService.uploadListingMedia(listingId, file, mediaType, isPrimary, order),
  });
};

export const useDeleteListingMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, mediaId }: { listingId: string; mediaId: string }) =>
      ListingService.deleteMedia(listingId, mediaId),
    onSuccess: (_, { listingId }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, listingId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, 'my', listingId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
    },
  });
};

export const useSetPrimaryListingMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, mediaId }: { listingId: string; mediaId: string }) =>
      ListingService.setPrimaryMedia(listingId, mediaId),
    onSuccess: (_, { listingId }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, listingId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, 'my', listingId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
    },
  });
};

export const useSubmitListing = () => {
  return useMutation({
    mutationFn: (listingId: string) => ListingService.submitListing(listingId),
  });
};

interface UseMyListingsFilters {
  type?: ListingType;
  status?: ListingStatus;
  expired?: boolean;
  isActive?: boolean;
  title?: string;
  categoryId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const useMyListings = (filters?: UseMyListingsFilters) => {
  return useQuery({
    queryKey: [
      QUERY_KEYS.MY_LISTINGS,
      filters?.type ?? 'all',
      filters?.status ?? 'all',
      filters?.expired === undefined ? 'e:u' : filters.expired ? 'e:1' : 'e:0',
      filters?.isActive === undefined ? 'a:u' : filters.isActive ? 'a:1' : 'a:0',
      filters?.title?.trim() ?? '',
      filters?.categoryId?.trim() ?? '',
      filters?.sortBy?.trim() ?? '',
      filters?.sortOrder ?? '',
    ],
    queryFn: () => ListingService.getMyListings(filters),
  });
};

/** اندازهٔ هر صفحه برای `useMyListingsInfinite` — هم‌تراز با کاتالوگ عمومی */
export const MY_LISTINGS_INFINITE_PAGE_SIZE = 18;

export const useMyListingsInfinite = (filters: UseMyListingsFilters | undefined) => {
  return useInfiniteQuery({
    queryKey: [
      QUERY_KEYS.MY_LISTINGS,
      'infinite',
      filters?.type ?? 'all',
      filters?.status ?? 'all',
      filters?.expired === undefined ? 'e:u' : filters.expired ? 'e:1' : 'e:0',
      filters?.isActive === undefined ? 'a:u' : filters.isActive ? 'a:1' : 'a:0',
      filters?.title?.trim() ?? '',
      filters?.categoryId?.trim() ?? '',
      filters?.sortBy?.trim() ?? '',
      filters?.sortOrder ?? '',
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      ListingService.getMyListings({
        ...filters,
        page: typeof pageParam === 'number' ? pageParam : 1,
        limit: MY_LISTINGS_INFINITE_PAGE_SIZE,
      }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length >= MY_LISTINGS_INFINITE_PAGE_SIZE ? allPages.length + 1 : undefined,
  });
};

export const useListingById = (listingId?: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.LISTING, listingId],
    queryFn: () => {
      if (!listingId) throw new Error('listingId is required');
      return ListingService.getListingById(listingId);
    },
    enabled: Boolean(listingId),
  });
};

/** آگهی متعلق به کاربر — همراه با `edit=1` در URL برای ویرایش */
export const useMyListingById = (listingId?: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.LISTING, 'my', listingId],
    queryFn: () => {
      if (!listingId) throw new Error('listingId is required');
      return ListingService.getMyListingById(listingId);
    },
    enabled: Boolean(listingId),
  });
};

export const useUpdateListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateListingPayload> & { status?: ListingStatus; isActive?: boolean };
    }) => ListingService.updateListing(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, variables.id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, 'my', variables.id] });
    },
  });
};

export const useUpdateListingWithFormData = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateListingFormDataPayload;
    }) => ListingService.updateListingWithFormData(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, variables.id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LISTING, 'my', variables.id] });
    },
  });
};

export const useDeleteListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listingId: string) => ListingService.deleteListing(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
    },
  });
};

export const useUpdateListingStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, status }: { listingId: string; status: ListingStatus }) =>
      ListingService.updateListing(listingId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_LISTINGS] });
    },
  });
};
