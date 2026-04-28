'use client';

import { PermissionGuard } from '@/components';
import { PageHeader } from '@/components/layout';
import { Permission } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card';

export default function OrdersPage() {
  return (
    <PermissionGuard
      permission={Permission.ORDER_VIEW}
      fallback={
        <div className="text-center py-12">
          <p className="text-red-500">You don't have permission to view orders.</p>
        </div>
      }
    >
      <div className="space-y-6">
        <PageHeader title="Orders" description="Track your purchases or your store orders" />

        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Your latest customer orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              No orders found. Orders will appear here once customers start purchasing.
            </div>
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
}
