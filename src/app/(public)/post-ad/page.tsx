'use client';

import { ROUTES } from '@/constants';
import { PostAdAuthGuard } from '@/features/post-ad/components/post-ad-auth-guard';
import { cn } from '@/utils';
import { ArrowRight, ChevronLeft, ShoppingCart, Tag } from 'lucide-react';
import Link from 'next/link';

const adTypes = [
  {
    key: 'sale',
    icon: Tag,
    name: 'ثبت آگهی فروش',
    desc: 'ثبت آگهی فروش انواع ضایعات فلزی، پلاستیکی، کاغذی و سایر مواد قابل بازیافت.',
    iconBg: 'bg-primary/10 text-primary',
    href: ROUTES.POST_AD_SALE,
  },
  {
    key: 'buy',
    icon: ShoppingCart,
    name: 'ثبت درخواست خرید',
    desc: 'ثبت نیاز خرید ضایعات موردنظر و دریافت پیشنهاد قیمت از فروشندگان فعال بازار.',
    iconBg: 'bg-emerald-500/10 text-emerald-500',
    href: ROUTES.POST_AD_BUY,
  },
] as const;

export default function PostAdPage() {
  return (
    <PostAdAuthGuard>
      <div className="min-h-[calc(100vh-76px)] flex items-start justify-center px-4 py-8 bg-background">
        <div className="w-full max-w-[860px] bg-card border border-border rounded-xl p-5 sm:p-6 shadow-sm">
          <Link
            href={ROUTES.HOME}
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground bg-secondary px-3 py-1.5 rounded-md"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت به خانه
          </Link>

          <div className="text-center mb-4 mt-3">
            <h1 className="text-2xl font-extrabold text-foreground">انتخاب نوع آگهی</h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {adTypes.map(({ key, icon: Icon, name, desc, iconBg, href }) => (
              <Link
                key={key}
                href={href}
                className={cn(
                  'flex items-center gap-3 p-3.5 border border-border rounded-lg bg-background',
                  'hover:border-primary/40 hover:shadow-md transition-all duration-200'
                )}
              >
                <div
                  className={cn(
                    'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
                    iconBg
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-foreground truncate">{name}</h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-5">
                    {desc}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-secondary text-muted-foreground flex items-center justify-center shrink-0">
                  <ChevronLeft className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PostAdAuthGuard>
  );
}
