'use client';

import { PermissionGuard } from '@/components';
import { PageHeader } from '@/components/layout';
import { ProductForm } from '@/features/product/components/product-form';
import { Permission } from '@/types';

export default function CreateProductPage() {
  return (
    <PermissionGuard
      permission={Permission.PRODUCT_CREATE}
      fallback={
        <div className="text-center py-12">
          <p className="text-red-500">You don't have permission to create products.</p>
        </div>
      }
    >
      <div className="space-y-6">
        <PageHeader title="Create Product" description="Add a new product to your inventory" />
        <ProductForm />
      </div>
    </PermissionGuard>
  );
}
