'use client';

import type { MarketUsersCatalogQuery } from '@/features/market-users-catalog/lib/market-users-catalog-query';
import { marketUsersCatalogFilterHref } from '@/features/market-users-catalog/lib/market-users-catalog-query';
import type { MarketUserSide } from '@/lib/public-market-users-fetch';
import { MobileCatalogFiltersFullPage } from '@/shared/components/layout';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { useRouter } from 'next/navigation';

type Props = {
  side: MarketUserSide;
  query: MarketUsersCatalogQuery;
  open: boolean;
  onClose: () => void;
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;
  onApplySearch: () => void;
  /** پیش‌فرض: «فیلتر کاربران» مثل مودال قبلی */
  title?: string;
};

export function MarketUsersMobileFiltersPage({
  side,
  query,
  open,
  onClose,
  searchDraft,
  onSearchDraftChange,
  onApplySearch,
  title = 'فیلتر کاربران',
}: Props) {
  const router = useRouter();

  const clearAll = () => {
    router.push(
      marketUsersCatalogFilterHref(side, query, {
        search: undefined,
        userType: undefined,
        page: 1,
      })
    );
    onClose();
  };

  return (
    <MobileCatalogFiltersFullPage
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full text-sm font-bold max-md:h-10 max-md:text-[13px]"
          onClick={clearAll}
        >
          پاک‌کردن فیلترها
        </Button>
      }
    >
      <div className="space-y-5">
        <section>
          <p className="mb-2 text-xs font-bold text-muted-foreground">جستجو</p>
          <Input
            value={searchDraft}
            onChange={(e) => onSearchDraftChange(e.target.value)}
            placeholder="نام، نام خانوادگی یا شرکت"
            className="h-10 text-[13px]"
          />
          <Button type="button" className="mt-2 w-full" onClick={onApplySearch}>
            اعمال
          </Button>
        </section>
        <section>
          <p className="mb-2 text-xs font-bold text-muted-foreground">نوع کاربر</p>
          <div className="grid grid-cols-1 gap-2">
            <Button
              type="button"
              variant={!query.userType ? 'default' : 'outline'}
              className="justify-start"
              onClick={() => {
                router.push(
                  marketUsersCatalogFilterHref(side, query, { userType: undefined, page: 1 })
                );
                onClose();
              }}
            >
              همه
            </Button>
            <Button
              type="button"
              variant={query.userType === 'INDIVIDUAL' ? 'default' : 'outline'}
              className="justify-start"
              onClick={() => {
                router.push(
                  marketUsersCatalogFilterHref(side, query, { userType: 'INDIVIDUAL', page: 1 })
                );
                onClose();
              }}
            >
              حقیقی
            </Button>
            <Button
              type="button"
              variant={query.userType === 'COMPANY' ? 'default' : 'outline'}
              className="justify-start"
              onClick={() => {
                router.push(
                  marketUsersCatalogFilterHref(side, query, { userType: 'COMPANY', page: 1 })
                );
                onClose();
              }}
            >
              حقوقی
            </Button>
          </div>
        </section>
      </div>
    </MobileCatalogFiltersFullPage>
  );
}
