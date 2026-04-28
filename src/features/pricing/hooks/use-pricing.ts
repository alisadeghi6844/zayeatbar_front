'use client';

import { QUERY_KEYS } from '@/constants';
import { PricingService } from '@/features/pricing/services/pricing-service';
import type { PriceTableQuery, UpsertPricePayload } from '@/features/pricing/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function usePriceTable(query: PriceTableQuery) {
  return useQuery({
    queryKey: [QUERY_KEYS.PRICE_TABLE, query],
    queryFn: () => PricingService.getPriceTable(query),
    placeholderData: (previousData) => previousData,
  });
}

export function usePriceById(id?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.PRICES, id],
    queryFn: () => {
      if (!id) throw new Error('price id is required');
      return PricingService.getPriceById(id);
    },
    enabled: Boolean(id),
  });
}

export function usePriceHistory(id?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.PRICE_HISTORY, id],
    queryFn: () => {
      if (!id) throw new Error('price id is required');
      return PricingService.getPriceHistory(id);
    },
    enabled: Boolean(id),
  });
}

export function useCreatePrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertPricePayload) => PricingService.createPrice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRICE_TABLE] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRICES] });
    },
  });
}

export function useUpdatePrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpsertPricePayload }) =>
      PricingService.updatePrice(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRICE_TABLE] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRICES, variables.id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRICE_HISTORY, variables.id] });
    },
  });
}

export function useDeletePrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => PricingService.deletePrice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRICE_TABLE] });
    },
  });
}
