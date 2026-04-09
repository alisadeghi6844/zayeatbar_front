import { ApiHandler } from '@/lib/axios';
import type { ApiResponse, PaginatedResponse, Product, ProductForm } from '@/types';

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sellerId?: string;
  page?: number;
  limit?: number;
}

export const ProductService = {
  async getProducts(filters?: ProductFilters): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams();

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      }
    }

    return ApiHandler.get(`/products?${params.toString()}`);
  },

  async getProduct(id: string): Promise<ApiResponse<Product>> {
    return ApiHandler.get(`/products/${id}`);
  },

  async createProduct(productData: ProductForm): Promise<ApiResponse<Product>> {
    const formData = new FormData();

    for (const [key, value] of Object.entries(productData)) {
      if (key === 'images' && Array.isArray(value)) {
        for (const file of value) {
          formData.append('images', file);
        }
      } else {
        formData.append(key, value.toString());
      }
    }

    return ApiHandler.post('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async updateProduct(
    id: string,
    productData: Partial<ProductForm>
  ): Promise<ApiResponse<Product>> {
    return ApiHandler.patch(`/products/${id}`, productData);
  },

  async deleteProduct(id: string): Promise<ApiResponse<null>> {
    return ApiHandler.delete(`/products/${id}`);
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    return ApiHandler.get('/products/categories');
  },

  async getSellerProducts(
    sellerId: string,
    filters?: Omit<ProductFilters, 'sellerId'>
  ): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams();

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      }
    }

    return ApiHandler.get(`/products/seller/${sellerId}?${params.toString()}`);
  },
};
