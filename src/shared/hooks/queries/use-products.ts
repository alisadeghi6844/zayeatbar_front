import { QUERY_KEYS } from '@/constants';
import { type ProductFilters, ProductService } from '@/services';
import type { PaginatedResponse, Product } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useProducts = (filters?: ProductFilters) => {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCTS, filters],
    queryFn: () => ProductService.getProducts(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCT, id],
    queryFn: () => ProductService.getProduct(id),
    enabled: !!id,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProductService.createProduct,
    onSuccess: () => {
      // Invalidate and refetch products list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRODUCTS] });
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Product> }) =>
      ProductService.updateProduct(id, data),
    onSuccess: (_, variables) => {
      // Invalidate specific product and products list
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.PRODUCT, variables.id],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRODUCTS] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProductService.deleteProduct,
    onSuccess: (_, productId) => {
      // Remove from cache and invalidate products list
      queryClient.removeQueries({ queryKey: [QUERY_KEYS.PRODUCT, productId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PRODUCTS] });
    },
  });
};

export const useProductCategories = () => {
  return useQuery({
    queryKey: ['product-categories'],
    queryFn: ProductService.getCategories,
    staleTime: 30 * 60 * 1000, // 30 minutes - categories don't change often
  });
};
