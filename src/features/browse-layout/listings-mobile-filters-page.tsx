'use client';

import { ROUTES } from '@/constants';
import {
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
  BrowseFilterSection,
  BrowseFilterStack,
} from '@/features/browse-layout';
import type { CatalogQuery } from '@/features/browse-layout/lib/catalog-query';
import {
  catalogPathWithQuery,
  mergeCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import { PriceInput } from '@/shared/components/common/price-input';
import { ProvinceCitySelect } from '@/shared/components/common/province-city-select';
import { mobileScreenHeaderBarClassName } from '@/shared/components/layout/mobile-screen-header';
import { useClientCategories } from '@/shared/hooks/queries/use-listings';
import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/shared/ui/modal';
import { Button } from '@/ui/button';
import { cn } from '@/utils';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';

const catalogPriceInputClass =
  'flex h-[34px] w-full rounded-[10px] border border-border/85 bg-muted/70 px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring max-md:h-8 max-md:px-2 max-md:text-[11px]';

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
    <div className="border-b border-border/85 px-0 py-3 max-md:py-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-1 py-1.5 text-start text-[13px] font-extrabold text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:text-[12px] max-sm:h-11 max-sm:py-0"
      >
        <span className="min-w-0 truncate">{title}</span>
        {open ? (
          <ChevronUp className="h-2.5 w-2.5 shrink-0 text-muted-foreground" aria-hidden />
        ) : (
          <ChevronDown className="h-2.5 w-2.5 shrink-0 text-muted-foreground" aria-hidden />
        )}
      </button>
      {open ? <div className="mt-3 max-md:mt-2">{children}</div> : null}
    </div>
  );
}

function FilterOption({
  label,
  checked,
  onClick,
}: {
  label: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-5 w-full items-center justify-between gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:px-1.5 max-md:py-1 max-md:text-[12px]"
    >
      <span className="min-w-0 truncate">{label}</span>
      <span
        className={`h-3.5 w-3.5 rounded-full border ${checked ? 'border-primary bg-primary' : 'border-border bg-card'}`}
      />
    </button>
  );
}

export function ListingsMobileFiltersPage({
  query,
  open,
  onClose,
}: {
  query: CatalogQuery;
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { data: categories = [], isLoading, isError, refetch } = useClientCategories();
  const [type, setType] = useState<CatalogQuery['type']>(query.type);
  const [priceType, setPriceType] = useState<CatalogQuery['priceType']>(query.priceType);
  const [categoryId, setCategoryId] = useState(query.categoryId);
  const [categoryName, setCategoryName] = useState(query.categoryName);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [province, setProvince] = useState(query.province ?? '');
  const [provinceName, setProvinceName] = useState(query.provinceName);
  const [city, setCity] = useState(query.city ?? '');
  const [cityName, setCityName] = useState(query.cityName);
  const [minPriceRaw, setMinPriceRaw] = useState(
    query.minPrice != null ? String(Math.floor(query.minPrice)) : ''
  );
  const [maxPriceRaw, setMaxPriceRaw] = useState(
    query.maxPrice != null ? String(Math.floor(query.maxPrice)) : ''
  );

  const showPriceRangeFilter = priceType === undefined || priceType === 'FIXED';

  const applyFilters = () => {
    const minN = minPriceRaw ? Number.parseInt(minPriceRaw, 10) : Number.NaN;
    const maxN = maxPriceRaw ? Number.parseInt(maxPriceRaw, 10) : Number.NaN;
    const next = mergeCatalogQuery(query, {
      type,
      priceType,
      categoryId,
      categoryName,
      province: province || undefined,
      provinceName: provinceName?.trim() ? provinceName : undefined,
      city: city || undefined,
      cityName: cityName?.trim() ? cityName : undefined,
      minPrice: minPriceRaw.trim() !== '' && Number.isFinite(minN) && minN >= 0 ? minN : undefined,
      maxPrice: maxPriceRaw.trim() !== '' && Number.isFinite(maxN) && maxN >= 0 ? maxN : undefined,
      page: 1,
    });
    router.push(catalogPathWithQuery(ROUTES.LISTINGS, next));
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-background lg:hidden">
      <div
        className={cn(
          'fixed inset-x-0 top-0 z-[61] justify-between bg-background/95 backdrop-blur',
          mobileScreenHeaderBarClassName
        )}
      >
        <h2 className="text-base font-extrabold text-foreground">فیلترها</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن فیلترها"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="h-full overflow-y-auto px-3 pb-24 pt-[calc(3.5rem+1rem)] sm:px-4 max-md:px-2.5 max-md:pb-22">
        <section className="border-b border-border/85 px-0 py-3 max-md:py-2">
          <button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex h-12 w-full items-center justify-between rounded-md px-1 py-0 text-start text-[13px] font-semibold text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:h-11 max-md:text-[12px]"
          >
            <span className="font-extrabold text-foreground max-md:text-[12px]">دسته‌بندی</span>
            <span className="mx-2 min-w-0 flex-1 truncate text-end text-muted-foreground max-md:text-[11px]">
              {categoryName?.trim() || 'انتخاب دسته‌بندی'}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
          </button>
        </section>

        <BrowseFilterSection
          title="شهر / استان"
          className="border-b border-border/85 px-0 py-3 max-md:py-2 [&>div:first-child]:max-md:mb-1 [&>div:first-child]:max-md:text-[12px]"
        >
          <ProvinceCitySelect
            idPrefix="catalog-listings-mobile-loc"
            variant="default"
            className="grid-cols-2 gap-2 max-sm:!grid-cols-2 max-md:gap-1.5"
            required={false}
            clearable
            province={province}
            city={city}
            onProvinceChange={(value, name) => {
              setProvince(value);
              setProvinceName(name?.trim() ? name : undefined);
              setCity('');
              setCityName(undefined);
            }}
            onCityChange={(value, name) => {
              setCity(value);
              setCityName(name?.trim() ? name : undefined);
            }}
          />
        </BrowseFilterSection>

        <CollapsibleFilterSection title="نوع آگهی" defaultOpen={false}>
          <BrowseFilterStack>
            <FilterOption
              label="همه"
              checked={type === undefined}
              onClick={() => setType(undefined)}
            />
            <FilterOption label="فروش" checked={type === 'SELL'} onClick={() => setType('SELL')} />
            <FilterOption
              label="درخواست خرید"
              checked={type === 'BUY'}
              onClick={() => setType('BUY')}
            />
          </BrowseFilterStack>
        </CollapsibleFilterSection>

        <CollapsibleFilterSection title="نوع پرداخت / قیمت" defaultOpen={false}>
          <BrowseFilterStack>
            <FilterOption
              label="همه"
              checked={priceType === undefined}
              onClick={() => setPriceType(undefined)}
            />
            <FilterOption
              label="مقطوع"
              checked={priceType === 'FIXED'}
              onClick={() => setPriceType('FIXED')}
            />
            <FilterOption
              label="توافقی"
              checked={priceType === 'NEGOTIABLE'}
              onClick={() => setPriceType('NEGOTIABLE')}
            />
            <FilterOption
              label="معاوضه"
              checked={priceType === 'BARTER'}
              onClick={() => setPriceType('BARTER')}
            />
          </BrowseFilterStack>
          {showPriceRangeFilter ? (
            <div className="mt-3 space-y-2 max-md:mt-2 max-md:space-y-1.5">
              <div className="space-y-1 max-md:space-y-0.5">
                <span className="block text-[12px] font-semibold text-muted-foreground max-md:text-[11px]">
                  حداقل قیمت (تومان)
                </span>
                <PriceInput
                  id="catalog-listings-mobile-min-price"
                  value={minPriceRaw}
                  onChange={setMinPriceRaw}
                  placeholder="حداقل"
                  className={catalogPriceInputClass}
                />
              </div>
              <div className="space-y-1 max-md:space-y-0.5">
                <span className="block text-[12px] font-semibold text-muted-foreground max-md:text-[11px]">
                  حداکثر قیمت (تومان)
                </span>
                <PriceInput
                  id="catalog-listings-mobile-max-price"
                  value={maxPriceRaw}
                  onChange={setMaxPriceRaw}
                  placeholder="حداکثر"
                  className={catalogPriceInputClass}
                />
              </div>
            </div>
          ) : null}
        </CollapsibleFilterSection>

        <Modal open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
          <ModalContent
            className="max-h-[96vh] overflow-hidden p-0 max-md:max-h-[100dvh]"
            showCloseButton
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
            }}
          >
            <ModalHeader className="border-b border-border px-4 py-3 max-md:px-3 max-md:py-2.5">
              <ModalTitle className="text-base max-md:text-[15px]">انتخاب دسته‌بندی</ModalTitle>
            </ModalHeader>
            <div className="max-h-[calc(96vh-64px)] overflow-y-auto p-4 max-md:max-h-[calc(100dvh-58px)] max-md:p-3">
              {isLoading ? (
                <BrowseFilterCategoryTreeSkeleton rows={9} compact />
              ) : isError ? (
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
              ) : (
                <BrowseFilterCategoryTree
                  compact
                  categories={categories}
                  selectedCategoryId={categoryId}
                  onSelectCategory={(cat) => {
                    setCategoryId(cat.id);
                    setCategoryName(cat.name);
                    setIsCategoryModalOpen(false);
                  }}
                  onClearCategory={() => {
                    setCategoryId(undefined);
                    setCategoryName(undefined);
                    setIsCategoryModalOpen(false);
                  }}
                />
              )}
            </div>
          </ModalContent>
        </Modal>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-[61] bg-background p-3 pb-[calc(env(safe-area-inset-bottom)+12px)] sm:px-4 max-md:px-2.5 max-md:py-2.5">
        <Button
          type="button"
          className="h-11 w-full text-sm font-bold max-md:h-10 max-md:text-[13px]"
          onClick={applyFilters}
        >
          اعمال تغییرات
        </Button>
      </div>
    </div>
  );
}
