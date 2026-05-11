import { QUERY_KEYS } from '@/constants';
import { SpecialBannerService } from '@/services';
import type { CreateSpecialBannerPayload, SpecialBanner } from '@/services/special-banner-service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useMySpecialBanners = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.MY_SPECIAL_BANNERS],
    queryFn: SpecialBannerService.my,
  });
};

export const useActiveSpecialBanners = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.ACTIVE_SPECIAL_BANNERS],
    queryFn: SpecialBannerService.active,
  });
};

export const useCreateSpecialBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSpecialBannerPayload) => SpecialBannerService.create(payload),
    onSuccess: (created: SpecialBanner) => {
      queryClient.setQueryData([QUERY_KEYS.MY_SPECIAL_BANNERS], (prev: unknown) => {
        if (Array.isArray(prev)) return [created, ...prev];
        return [created];
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_SPECIAL_BANNERS] });
    },
  });
};
