'use client';

import { ProductListSkeleton } from '@/components';
import { useToast } from '@/hooks';
import { useProducts } from '@/hooks/queries';
import { useCartStore } from '@/store';
import type { Product } from '@/types';
import { Button } from '@/ui/button';
import { ProductCard } from './product-card';

interface ProductListProps {
  filters?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
  };
}

export const ProductList: React.FC<ProductListProps> = ({ filters }) => {
  const { data, isLoading, error, refetch } = useProducts(filters);
  const { addItem } = useCartStore();
  const { toast } = useToast();

  const handleAddToCart = (product: Product) => {
    addItem(product);
    toast({
      title: 'Added to cart',
      description: `${product.name} has been added to your cart.`,
    });
  };

  if (isLoading) {
    return <ProductListSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Failed to load products</p>
        <Button variant="link" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const products = data?.data || [];

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No products found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
      ))}
    </div>
  );
};
