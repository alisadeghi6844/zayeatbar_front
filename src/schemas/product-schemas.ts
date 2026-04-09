import { z } from 'zod';

export const productSchema = z.object({
  name: z
    .string()
    .min(1, 'Product name is required')
    .min(3, 'Product name must be at least 3 characters')
    .max(100, 'Product name must be less than 100 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  price: z.number().min(0.01, 'Price must be greater than 0').max(999999.99, 'Price is too high'),
  category: z.string().min(1, 'Category is required'),
  stock: z.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
  images: z
    .array(z.instanceof(File))
    .min(1, 'At least one image is required')
    .max(5, 'Maximum 5 images allowed')
    .refine(
      (files) => files.every((file) => file.size <= 5 * 1024 * 1024),
      'Each image must be less than 5MB'
    )
    .refine(
      (files) =>
        files.every((file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)),
      'Only JPEG, PNG, and WebP images are allowed'
    ),
});

export const updateProductSchema = productSchema
  .partial()
  .omit({ images: true })
  .extend({
    images: z
      .array(z.instanceof(File))
      .max(5, 'Maximum 5 images allowed')
      .refine(
        (files) => files.every((file) => file.size <= 5 * 1024 * 1024),
        'Each image must be less than 5MB'
      )
      .refine(
        (files) =>
          files.every((file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)),
        'Only JPEG, PNG, and WebP images are allowed'
      )
      .optional(),
  });

export const productFiltersSchema = z.object({
  category: z.string().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  search: z.string().optional(),
  sellerId: z.string().optional(),
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(12),
});

export type ProductFormData = z.infer<typeof productSchema>;
export type UpdateProductFormData = z.infer<typeof updateProductSchema>;
export type ProductFiltersData = z.infer<typeof productFiltersSchema>;
