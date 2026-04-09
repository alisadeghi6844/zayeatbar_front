'use client';

import { usePermission } from '@/hooks';
import { useUIStore } from '@/store';
import { Permission, type Role } from '@/types';
import { cn } from '@/utils';
import { Home, List, Package, Plus, Settings, ShoppingCart, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: Permission;
  roles?: Role[];
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: Home,
  },
  {
    title: 'Products',
    href: '/dashboard/products',
    icon: Package,
    permission: Permission.PRODUCT_VIEW,
  },
  {
    title: 'Create Product',
    href: '/dashboard/products/create',
    icon: Plus,
    permission: Permission.PRODUCT_CREATE,
  },
  {
    title: 'Orders',
    href: '/dashboard/orders',
    icon: ShoppingCart,
    permission: Permission.ORDER_VIEW,
  },
  {
    title: 'Users',
    href: '/dashboard/users',
    icon: Users,
    permission: Permission.USER_MANAGE,
  },
  {
    title: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
];

export const DashboardSidebar = () => {
  const pathname = usePathname();
  const { checkPermission } = usePermission();
  const { sidebarOpen } = useUIStore();

  const filteredNavItems = navItems.filter((item) => {
    if (item.permission) {
      return checkPermission(item.permission);
    }
    return true;
  });

  return (
    <aside
      className={cn(
        'bg-white border-r border-gray-200 w-64 min-h-screen transition-transform duration-200',
        'lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      <nav className="p-6 space-y-2">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
