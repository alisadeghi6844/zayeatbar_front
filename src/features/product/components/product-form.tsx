'use client';

import { FormField } from '@/components';
import { ROUTES } from '@/constants';
import { useToast } from '@/hooks';
import { type ProductFormData, productSchema } from '@/schemas';
import { ProductService } from '@/services';
import { Button } from '@/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';
import { Input } from '@/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

interface ProductFormProps {
  initialData?: Partial<ProductFormData>;
  isEditing?: boolean;
  productId?: string;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  isEditing = false,
  productId,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const methods = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      price: initialData?.price || 0,
      category: initialData?.category || '',
      stock: initialData?.stock || 0,
      images: [],
    },
  });

  const onSubmit = async (data: ProductFormData) => {
    setIsLoading(true);
    try {
      // Convert FileList to string array (in real app, upload files first)
      const formData = {
        name: data.name,
        description: data.description,
        price: data.price,
        category: data.category,
        stock: data.stock,
        images:
          data.images instanceof FileList
            ? Array.from(data.images).map((file) => file.name) // Temporary - should upload files
            : Array.isArray(data.images) && typeof data.images[0] === 'string'
              ? (data.images as unknown as string[])
              : [],
      };

      if (isEditing && productId) {
        await ProductService.updateProduct(productId, formData);
        toast({
          title: 'Product updated',
          description: 'Your product has been successfully updated.',
        });
      } else {
        await ProductService.createProduct(formData);
        toast({
          title: 'Product created',
          description: 'Your product has been successfully created.',
        });
      }
      router.push(`${ROUTES.DASHBOARD}/products`);
    } catch (error: unknown) {
      const errorMessage =
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'data' in error.response &&
        error.response.data &&
        typeof error.response.data === 'object' &&
        'message' in error.response.data &&
        typeof error.response.data.message === 'string'
          ? error.response.data.message
          : 'An error occurred.';

      toast({
        title: isEditing ? 'Update failed' : 'Creation failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Product' : 'Create New Product'}</CardTitle>
      </CardHeader>
      <CardContent>
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
            <FormField name="name" label="Product Name" placeholder="Enter product name" required />

            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                {...methods.register('description')}
                placeholder="Enter product description"
                className="w-full min-h-[100px] px-3 py-2 border border-input rounded-md resize-vertical"
              />
              {methods.formState.errors.description && (
                <p className="text-sm text-red-500 mt-1">
                  {methods.formState.errors.description.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                name="price"
                label="Price"
                type="number"
                step="0.01"
                placeholder="0.00"
                required
              />

              <FormField
                name="stock"
                label="Stock Quantity"
                type="number"
                placeholder="0"
                required
              />
            </div>

            <FormField name="category" label="Category" placeholder="Enter category" required />

            <div>
              <label htmlFor="images" className="block text-sm font-medium mb-2">
                Product Images <span className="text-red-500">*</span>
              </label>
              <Input
                id="images"
                type="file"
                multiple
                accept="image/*"
                {...methods.register('images')}
                className="w-full px-3 py-2 border border-input rounded-md"
              />
              {methods.formState.errors.images && (
                <p className="text-sm text-red-500 mt-1">
                  {methods.formState.errors.images.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Upload up to 5 images (max 5MB each)
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                type="submit"
                loading={isLoading}
                loadingText={isEditing ? 'Updating...' : 'Creating...'}
                fullWidth
              >
                {isEditing ? 'Update Product' : 'Create Product'}
              </Button>

              <Button type="button" variant="outline" onClick={() => router.back()} fullWidth>
                Cancel
              </Button>
            </div>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
};
