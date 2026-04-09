'use client';

import { PermissionGuard } from '@/components';
import { PageHeader } from '@/components/layout';
import { ProductList } from '@/features/product/components/product-list';
import { Permission } from '@/types';
import { Button } from '@/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function ProductsPage() {
  return (
    <PermissionGuard
      permission={Permission.PRODUCT_VIEW}
      fallback={
        <div className="text-center py-12">
          <p className="text-red-500">You don't have permission to view products.</p>
        </div>
      }
    >
      <div className="space-y-6">
        <PageHeader
          title="Products"
          description="Manage your product inventory"
          actions={
            <PermissionGuard permission={Permission.PRODUCT_CREATE}>
              <Button asChild>
                <Link href="/dashboard/products/create" className="inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Product
                </Link>
              </Button>
            </PermissionGuard>
          }
        />
        <ProductList />
      </div>
    </PermissionGuard>
  );
}
