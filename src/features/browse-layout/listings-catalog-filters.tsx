'use client';

import {
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
  BrowseFilterSection,
  BrowseFilterStack,
} from '@/features/browse-layout';
import { BrowseCatalogFiltersAside } from '@/features/browse-layout/browse-catalog-filters-shell';
import {
  CatalogRadioLink,
  catalogFilterHref,
} from '@/features/browse-layout/lib/catalog-filter-url';
import type { CatalogQuery } from '@/features/browse-layout/lib/catalog-query';
import { ListingsCatalogSidebarFooter } from '@/features/browse-layout/listings-catalog-sidebar-footer';
import { PriceInput } from '@/shared/components/common/price-input';
import { ProvinceCitySelect } from '@/shared/components/common/province-city-select';
import { useClientCategories } from '@/shared/hooks/queries/use-listings';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/shared/ui/modal';
import { Button } from '@/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

/** اسکرول کل فیلترها در پوستهٔ `BrowseCatalogFiltersAside` است؛ اینجا فقط استایل اسکرول‌بار درخت */
const categoryFilterTreeClass = 'category-filter-scroll min-h-0 min-w-0';

/** هم‌تراز با `BrowseRangeRow` در فیلتر کاتالوگ */
const catalogPriceInputClass =
  'flex h-[34px] w-full rounded-[10px] border border-border/85 bg-muted/70 px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring';

export type ListingsCatalogFilterSectionsProps = {
  query: CatalogQuery;
};

function CollapsibleFilterSection({
  title,
  defaultOpen,
  children,
}: {
  title: ReactNode;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/85 px-[18px] py-4 last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-1 py-1.5 text-start text-[13px] font-extrabold text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0 truncate">{title}</span>
        {open ? (
          <ChevronUp className="h-2.5 w-2.5 shrink-0 text-muted-foreground" aria-hidden />
        ) : (
          <ChevronDown className="h-2.5 w-2.5 shrink-0 text-muted-foreground" aria-hidden />
        )}
      </button>
      {open ? <div className="mt-3">{children}</div> : null}
    </div>
  );
}

/**
 * فقط سکشن‌های فیلتر آگهی (بدون پوستهٔ پنل) — برای تزریق داخل `BrowseCatalogFiltersAside`.
 * دسته و شهر/استان همیشه باز؛ نوع آگهی و نوع پرداخت پیش‌فرض بسته و با کلیک باز می‌شوند.
 */
export function ListingsCatalogFilterSections({ query }: ListingsCatalogFilterSectionsProps) {
  const router = useRouter();
  const queryRef = useRef(query);
  queryRef.current = query;

  /** اعمال فوری URL؛ درخواست لیست سمت کلاینت با `useDebouncedValue` در کاتالوگ دیبانس می‌شود. */
  const pushCatalog = useCallback(
    (patch: Partial<CatalogQuery>) => {
      router.push(catalogFilterHref(queryRef.current, patch));
    },
    [router]
  );

  const { data: categories = [], isLoading, isError, refetch } = useClientCategories();
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [provinceId, setProvinceId] = useState(query.province ?? '');
  const [cityId, setCityId] = useState(query.city ?? '');

  useEffect(() => {
    setProvinceId(query.province ?? '');
    setCityId(query.city ?? '');
  }, [query.province, query.city]);

  const [minPriceRaw, setMinPriceRaw] = useState(() =>
    query.minPrice != null ? String(Math.floor(query.minPrice)) : ''
  );
  const [maxPriceRaw, setMaxPriceRaw] = useState(() =>
    query.maxPrice != null ? String(Math.floor(query.maxPrice)) : ''
  );

  useEffect(() => {
    setMinPriceRaw(query.minPrice != null ? String(Math.floor(query.minPrice)) : '');
    setMaxPriceRaw(query.maxPrice != null ? String(Math.floor(query.maxPrice)) : '');
  }, [query.minPrice, query.maxPrice]);

  const href = (patch: Partial<CatalogQuery>) => catalogFilterHref(query, patch);

  const showPriceRangeFilter = query.priceType === undefined || query.priceType === 'FIXED';

  return (
    <>
      <BrowseFilterSection title="دسته‌بندی" className="px-3">
        {isLoading ? (
          <div className={categoryFilterTreeClass}>
            <BrowseFilterCategoryTreeSkeleton rows={9} compact />
          </div>
        ) : null}
        {isError ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center text-[13px] text-destructive">
            بارگذاری دسته‌ها ناموفق بود.
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 w-full text-[13px]"
              onClick={() => refetch()}
            >
              تلاش مجدد
            </Button>
          </div>
        ) : null}
        {!isLoading && !isError ? (
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full md:hidden"
              onClick={() => setIsCategoryModalOpen(true)}
            >
              دسته‌بندی
            </Button>
            <div className={`hidden md:block ${categoryFilterTreeClass}`}>
              <BrowseFilterCategoryTree
                compact
                categories={categories}
                selectedCategoryId={query.categoryId}
                onSelectCategory={(cat) => {
                  pushCatalog({ categoryId: cat.id, categoryName: cat.name });
                }}
                onClearCategory={() => {
                  pushCatalog({ categoryId: undefined });
                }}
              />
            </div>
            <Modal open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
              <ModalContent
                className="!right-auto !bottom-auto !left-1/2 !top-1/2 !-translate-x-1/2 !-translate-y-1/2 max-h-[85vh] overflow-hidden p-0"
                showCloseButton
                aria-describedby={undefined}
              >
                <ModalHeader className="border-b border-border px-4 py-3">
                  <ModalTitle className="text-base">دسته‌بندی</ModalTitle>
                </ModalHeader>
                <div className="max-h-[calc(85vh-64px)] overflow-y-auto p-4">
                  <BrowseFilterCategoryTree
                    compact
                    categories={categories}
                    selectedCategoryId={query.categoryId}
                    onSelectCategory={(cat) => {
                      pushCatalog({ categoryId: cat.id, categoryName: cat.name });
                      setIsCategoryModalOpen(false);
                    }}
                    onClearCategory={() => {
                      pushCatalog({ categoryId: undefined });
                      setIsCategoryModalOpen(false);
                    }}
                  />
                </div>
              </ModalContent>
            </Modal>
          </div>
        ) : null}
      </BrowseFilterSection>

      <BrowseFilterSection title="شهر / استان">
        <div className="space-y-2">
          <ProvinceCitySelect
            idPrefix="catalog-listings-loc"
            variant="compact"
            required={false}
            clearable
            province={provinceId}
            city={cityId}
            onProvinceChange={(value, name) => {
              setProvinceId(value);
              setCityId('');
              pushCatalog({
                province: value || undefined,
                provinceName: name?.trim() ? name : undefined,
                city: undefined,
                cityName: undefined,
              });
            }}
            onCityChange={(value, name) => {
              setCityId(value);
              pushCatalog({
                city: value || undefined,
                cityName: name?.trim() ? name : undefined,
              });
            }}
          />
        </div>
      </BrowseFilterSection>

      <CollapsibleFilterSection title="نوع آگهی" defaultOpen={false}>
        <BrowseFilterStack>
          <CatalogRadioLink
            href={href({ type: undefined })}
            label="همه"
            checked={query.type === undefined}
          />
          <CatalogRadioLink
            href={href({ type: 'SELL' })}
            label="فروش"
            checked={query.type === 'SELL'}
          />
          <CatalogRadioLink
            href={href({ type: 'BUY' })}
            label="درخواست خرید"
            checked={query.type === 'BUY'}
          />
        </BrowseFilterStack>
      </CollapsibleFilterSection>

      <CollapsibleFilterSection title="نوع پرداخت / قیمت" defaultOpen={false}>
        <BrowseFilterStack>
          <CatalogRadioLink
            href={href({ priceType: undefined })}
            label="همه"
            checked={query.priceType === undefined}
          />
          <CatalogRadioLink
            href={href({ priceType: 'FIXED' })}
            label="مقطوع"
            checked={query.priceType === 'FIXED'}
          />
          <CatalogRadioLink
            href={href({ priceType: 'NEGOTIABLE' })}
            label="توافقی"
            checked={query.priceType === 'NEGOTIABLE'}
          />
          <CatalogRadioLink
            href={href({ priceType: 'BARTER' })}
            label="معاوضه"
            checked={query.priceType === 'BARTER'}
          />
        </BrowseFilterStack>
        {showPriceRangeFilter ? (
          <div className="mt-3 space-y-2">
            <div className="space-y-1">
              <span className="block text-[12px] font-semibold text-muted-foreground">
                حداقل قیمت (تومان)
              </span>
              <PriceInput
                id="catalog-listings-min-price"
                value={minPriceRaw}
                onChange={setMinPriceRaw}
                placeholder="حداقل"
                className={catalogPriceInputClass}
              />
            </div>
            <div className="space-y-1">
              <span className="block text-[12px] font-semibold text-muted-foreground">
                حداکثر قیمت (تومان)
              </span>
              <PriceInput
                id="catalog-listings-max-price"
                value={maxPriceRaw}
                onChange={setMaxPriceRaw}
                placeholder="حداکثر"
                className={catalogPriceInputClass}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="w-full text-[13px]"
              onClick={() => {
                const minN = minPriceRaw ? Number.parseInt(minPriceRaw, 10) : Number.NaN;
                const maxN = maxPriceRaw ? Number.parseInt(maxPriceRaw, 10) : Number.NaN;
                pushCatalog({
                  minPrice:
                    minPriceRaw.trim() !== '' && Number.isFinite(minN) && minN >= 0
                      ? minN
                      : undefined,
                  maxPrice:
                    maxPriceRaw.trim() !== '' && Number.isFinite(maxN) && maxN >= 0
                      ? maxN
                      : undefined,
                });
              }}
            >
              اعمال محدوده قیمت
            </Button>
          </div>
        ) : null}
      </CollapsibleFilterSection>
    </>
  );
}

/** پوسته + فیلترهای پیش‌فرض آگهی (ترکیب رایج). */
export function ListingsCatalogFilters(props: ListingsCatalogFilterSectionsProps) {
  return (
    <BrowseCatalogFiltersAside sidebarFooter={<ListingsCatalogSidebarFooter />}>
      <ListingsCatalogFilterSections {...props} />
    </BrowseCatalogFiltersAside>
  );
}
