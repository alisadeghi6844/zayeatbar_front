'use client';

import { Container } from '@/components/layout';
import { ROUTES } from '@/constants';
import { CategoryMegaMenu } from '@/features/layout/components/category-mega-menu';
import { useAuthStore, useCartStore } from '@/store';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { cn } from '@/utils';
import { CarFront, Search, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';

export const PublicHeader = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { itemCount } = useCartStore();

  return (
    <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
      <Container>
        <div dir="rtl" className="flex h-[88px] items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2 text-2xl font-extrabold text-primary"
            >
              <CarFront className="h-8 w-8" aria-hidden="true" />
              الیت‌پارت
            </Link>

            <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
              <CategoryMegaMenu />
              <Link href={`${ROUTES.HOME}#request`} className="hover:text-primary">
                ثبت درخواست قطعه
              </Link>
              <Link href={`${ROUTES.HOME}#service`} className="hover:text-primary">
                خدمات در محل
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden md:flex items-center gap-2 rounded-full bg-input px-4 py-2 w-[240px]">
              <Search className="h-[18px] w-[18px] text-muted-foreground" aria-hidden="true" />
              <Input
                aria-label="جستجوی سریع"
                placeholder="جستجوی سریع..."
                className={cn(
                  'h-auto border-0 bg-transparent p-0 text-[13px] shadow-none focus-visible:border-0 focus-visible:ring-0 focus-visible:ring-offset-0'
                )}
              />
            </div>

            <Button variant="outline" asChild className="hidden sm:inline-flex gap-2">
              <Link href={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN}>
                <User className="h-[18px] w-[18px]" aria-hidden="true" />
                {isAuthenticated ? user?.name || 'حساب کاربری' : 'ورود / ثبت‌نام'}
              </Link>
            </Button>

            <Button variant="ghost" size="icon" asChild>
              <Link href={ROUTES.CART} className="relative" aria-label="سبد خرید">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-destructive text-destructive-foreground text-[11px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-background">
                    {itemCount}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    </header>
  );
};
