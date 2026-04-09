import { QUERY_KEYS } from '@/constants';
import { type CreateOrderData, type OrderFilters, OrderService } from '@/services';
import type { Order, OrderStatus } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useOrders = (filters?: OrderFilters) => {
  return useQuery({
    queryKey: [QUERY_KEYS.ORDERS, filters],
    queryFn: () => OrderService.getOrders(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes - orders change more frequently
  });
};

export const useOrder = (id: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.ORDERS, id],
    queryFn: () => OrderService.getOrder(id),
    enabled: !!id,
  });
};

export const useUserOrders = (userId: string, filters?: Omit<OrderFilters, 'userId'>) => {
  return useQuery({
    queryKey: [QUERY_KEYS.ORDERS, 'user', userId, filters],
    queryFn: () => OrderService.getUserOrders(userId, filters),
    enabled: !!userId,
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderData: CreateOrderData) => OrderService.createOrder(orderData),
    onSuccess: () => {
      // Invalidate orders list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ORDERS] });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      OrderService.updateOrderStatus(id, status),
    onSuccess: (_, variables) => {
      // Invalidate specific order and orders list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ORDERS, variables.id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ORDERS] });
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: OrderService.cancelOrder,
    onSuccess: (_, orderId) => {
      // Invalidate specific order and orders list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ORDERS, orderId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ORDERS] });
    },
  });
};
