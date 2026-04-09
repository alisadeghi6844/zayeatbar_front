'use client';

import { PageHeader } from '@/components/layout';
import { usePermission } from '@/hooks';
import { useAuthStore } from '@/store';
import { Permission } from '@/types';
import { Button } from '@/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card';
import { DollarSign, Package, ShoppingCart, Users } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { checkPermission } = usePermission();

  const stats = [
    {
      title: 'Total Products',
      value: '24',
      description: '+2 from last month',
      icon: Package,
      show: checkPermission(Permission.PRODUCT_VIEW),
    },
    {
      title: 'Total Orders',
      value: '156',
      description: '+12 from last month',
      icon: ShoppingCart,
      show: checkPermission(Permission.ORDER_VIEW),
    },
    {
      title: 'Total Users',
      value: '1,234',
      description: '+89 from last month',
      icon: Users,
      show: checkPermission(Permission.USER_MANAGE),
    },
    {
      title: 'Revenue',
      value: '$12,345',
      description: '+15% from last month',
      icon: DollarSign,
      show: true,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name}!`}
        description="Here's what's happening with your marketplace today."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats
          .filter((stat) => stat.show)
          .map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest marketplace activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">New order received</p>
                  <p className="text-xs text-muted-foreground">2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Product updated</p>
                  <p className="text-xs text-muted-foreground">5 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">New user registered</p>
                  <p className="text-xs text-muted-foreground">1 hour ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks you might want to perform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button variant="ghost" fullWidth className="justify-start text-sm">
                Add new product
              </Button>
              <Button variant="ghost" fullWidth className="justify-start text-sm">
                View pending orders
              </Button>
              <Button variant="ghost" fullWidth className="justify-start text-sm">
                Update inventory
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
