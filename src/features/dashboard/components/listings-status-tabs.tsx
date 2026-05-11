'use client';

import type { ListingType } from '@/types';
import { cn } from '@/utils';
import type { ListingTabKey } from '@/utils/listing-tab';
import { CalendarOff, CheckCircle2, Clock3, LayoutGrid, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

const statusTabs: Array<{ tab: ListingTabKey; label: string; icon: ReactNode }> = [
  {
    tab: 'all',
    label: 'همه',
    icon: <LayoutGrid className="size-3.5" />,
  },
  {
    tab: 'pending',
    label: 'در انتظار تایید',
    icon: <Clock3 className="size-3.5" />,
  },
  {
    tab: 'approved',
    label: 'آگهی‌های تایید شده',
    icon: <CheckCircle2 className="size-3.5" />,
  },
  { tab: 'rejected', label: 'آگهی‌های رد شده', icon: <X className="size-3.5" /> },
  { tab: 'active', label: 'آگهی‌های فعال', icon: <Sparkles className="size-3.5" /> },
  { tab: 'expired', label: 'منقضی شده', icon: <CalendarOff className="size-3.5" /> },
];

function listingsBase(type: ListingType) {
  return `/dashboard/listings/${type === 'SELL' ? 'sell' : 'buy'}`;
}

export function ListingsStatusTabs({
  type,
  activeTab,
}: {
  type: ListingType;
  activeTab: ListingTabKey;
}) {
  const searchParams = useSearchParams();

  return (
    <div className="p-0">
      <div className="max-md:-mx-1 max-md:overflow-x-auto max-md:px-1 max-md:pb-1 max-md:[scrollbar-width:none] max-md:[-ms-overflow-style:none] max-md:[&::-webkit-scrollbar]:hidden">
        <div className="flex items-center gap-1 max-md:min-w-max max-md:snap-x max-md:snap-mandatory">
          {statusTabs.map((item) => {
            const params = new URLSearchParams(searchParams.toString());
            if (item.tab === 'all') {
              params.delete('tab');
            } else {
              params.set('tab', item.tab);
            }
            const q = params.toString();
            const href = q ? `${listingsBase(type)}?${q}` : listingsBase(type);
            const active = item.tab === activeTab;
            return (
              <Link
                key={item.tab}
                href={href}
                className={cn(
                  'group flex min-h-[28px] max-w-full items-center gap-1 rounded-md px-1.5 py-1 text-[13px] font-bold leading-tight transition sm:min-w-0 sm:max-w-[9.5rem] max-md:shrink-0 max-md:snap-start max-md:border max-md:border-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  active
                    ? 'bg-gradient-to-b from-primary/16 via-accent/12 to-primary/6 text-primary ring-1 ring-accent/30'
                    : 'bg-secondary/25 text-foreground/90 hover:bg-secondary/40 hover:text-foreground'
                )}
              >
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full transition',
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'bg-background text-muted-foreground group-hover:text-foreground'
                  )}
                >
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1 text-right leading-snug">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
