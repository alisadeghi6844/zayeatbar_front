import { ApiHandler } from '@/lib/axios';
import type { Address, ApiResponse, Order, OrderStatus, PaginatedResponse } from '@/types';

export interface CreateOrderData {
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress: Address;
}

export interface OrderFilters {
  status?: OrderStatus;
  userId?: string;
  page?: number;
  limit?: number;
}

export const OrderService = {
  async createOrder(orderData: CreateOrderData): Promise<ApiResponse<Order>> {
    return ApiHandler.post('/orders', orderData);
  },

  async getOrders(filters?: OrderFilters): Promise<PaginatedResponse<Order>> {
    const params = new URLSearchParams();

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      }
    }

    return ApiHandler.get(`/orders?${params.toString()}`);
  },

  async getOrder(id: string): Promise<ApiResponse<Order>> {
    return ApiHandler.get(`/orders/${id}`);
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<ApiResponse<Order>> {
    return ApiHandler.patch(`/orders/${id}/status`, { status });
  },

  async getUserOrders(
    userId: string,
    filters?: Omit<OrderFilters, 'userId'>
  ): Promise<PaginatedResponse<Order>> {
    const params = new URLSearchParams();

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      }
    }

    return ApiHandler.get(`/orders/user/${userId}?${params.toString()}`);
  },

  async cancelOrder(id: string): Promise<ApiResponse<Order>> {
    return ApiHandler.patch(`/orders/${id}/cancel`);
  },
};
