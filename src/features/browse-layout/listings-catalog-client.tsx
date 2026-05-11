'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import {
  BrowseContainer,
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
  BrowseListingBody,
  BrowsePageShell,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import { catalogFilterHref } from '@/features/browse-layout/lib/catalog-filter-url';
import {
  CATALOG_LISTING_SORT_OPTIONS,
  type CatalogListingSort,
  type CatalogQuery,
  mergeCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import { buildListingsAppliedFilterChips } from '@/features/browse-layout/listings-applied-filter-chips';
import { ListingsAppliedFilterChips } from '@/features/browse-layout/listings-applied-filter-chips';
import { ListingsInfiniteScroll } from '@/features/browse-layout/listings-infinite-scroll';
import { ListingsMobileFiltersPage } from '@/features/browse-layout/listings-mobile-filters-page';
import {
  HorizontalChipsSlider,
  HorizontalChipsSliderSlide,
} from '@/shared/components/common/horizontal-chips-slider';
import { MinimalSortSelect } from '@/shared/components/common/minimal-sort-select';
import { useClientCategories } from '@/shared/hooks/queries/use-listings';
import { Button } from '@/shared/ui/button';
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle } from '@/shared/ui/modal';
import type { Listing, PublicListingsMeta } from '@/types';
import { cn } from '@/utils';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Shapes,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

export type ListingsCatalogClientProps = {
  listings: Listing[];
  meta: PublicListingsMeta;
  query: CatalogQuery;
  /** پنل فیلترها — معمولاً `BrowseCatalogFiltersAside` + سکشن‌های داینامیک */
  filters: ReactNode;
};

type LocationOption = { id: number | string; name: string };
const LOCATION_API_BASE_URL = config.api.baseUrl;

function toArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const maybeData = (payload as { data?: unknown }).data;
    if (Array.isArray(maybeData)) return maybeData as T[];
  }
  return [];
}

export function ListingsCatalogClient({
  listings,
  meta,
  query,
  filters,
}: ListingsCatalogClientProps) {
  const router = useRouter();
  const mobileResultsScrollRef = useRef<HTMLDivElement>(null);
  const desktopResultsScrollRef = useRef<HTMLDivElement>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isMobileCategoryOpen, setIsMobileCategoryOpen] = useState(false);
  const [isMobileLocationOpen, setIsMobileLocationOpen] = useState(false);
  const [isProvincePickerOpen, setIsProvincePickerOpen] = useState(false);
  const [isCityPickerOpen, setIsCityPickerOpen] = useState(false);
  const [quickProvince, setQuickProvince] = useState(query.province ?? '');
  const [quickProvinceName, setQuickProvinceName] = useState(query.provinceName);
  const [quickCity, setQuickCity] = useState(query.city ?? '');
  const [quickCityName, setQuickCityName] = useState(query.cityName);
  const [provinceSearch, setProvinceSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [cities, setCities] = useState<LocationOption[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const shouldLoadLocationOptions =
    isMobileLocationOpen || isProvincePickerOpen || isCityPickerOpen;
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
    refetch,
  } = useClientCategories();
  const fetchQuery = useMemo(() => mergeCatalogQuery(query, {}), [query]);
  const mobileChips = useMemo(
    () => buildListingsAppliedFilterChips(query, { includeSort: false }),
    [query]
  );

  const sortSelectValue = useMemo(
    () =>
      CATALOG_LISTING_SORT_OPTIONS.find((o) => o.value === query.sort) ??
      CATALOG_LISTING_SORT_OPTIONS[0],
    [query.sort]
  );
  useEffect(() => {
    setQuickProvince(query.province ?? '');
    setQuickProvinceName(query.provinceName);
    setQuickCity(query.city ?? '');
    setQuickCityName(query.cityName);
  }, [query.city, query.cityName, query.province, query.provinceName]);

  useEffect(() => {
    if (!shouldLoadLocationOptions) return;
    let isCancelled = false;
    const fetchProvinces = async () => {
      try {
        setIsLoadingProvinces(true);
        const response = await fetch(`${LOCATION_API_BASE_URL}/provinces`);
        if (!response.ok) {
          if (!isCancelled) setProvinces([]);
          return;
        }
        const payload = (await response.json()) as unknown;
        if (!isCancelled) setProvinces(toArray<LocationOption>(payload));
      } finally {
        if (!isCancelled) setIsLoadingProvinces(false);
      }
    };
    void fetchProvinces();
    return () => {
      isCancelled = true;
    };
  }, [shouldLoadLocationOptions]);

  useEffect(() => {
    if (!shouldLoadLocationOptions) return;
    let isCancelled = false;
    const fetchCities = async () => {
      if (!quickProvince) {
        setCities([]);
        return;
      }
      try {
        setIsLoadingCities(true);
        const response = await fetch(`${LOCATION_API_BASE_URL}/cities?provinceId=${quickProvince}`);
        if (!response.ok) {
          if (!isCancelled) setCities([]);
          return;
        }
        const payload = (await response.json()) as unknown;
        if (!isCancelled) setCities(toArray<LocationOption>(payload));
      } finally {
        if (!isCancelled) setIsLoadingCities(false);
      }
    };
    void fetchCities();
    return () => {
      isCancelled = true;
    };
  }, [quickProvince, shouldLoadLocationOptions]);

  const filteredProvinces = useMemo(() => {
    const q = provinceSearch.trim().toLowerCase();
    if (!q) return provinces;
    return provinces.filter((item) => item.name.toLowerCase().includes(q));
  }, [provinceSearch, provinces]);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((item) => item.name.toLowerCase().includes(q));
  }, [cities, citySearch]);

  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <div className="flex min-h-0 flex-1 flex-col lg:hidden">
          <BrowseResultsToolbar className="mb-3 max-w-full shrink-0">
            <div className="min-w-0 max-w-full flex-1 overflow-hidden ps-1 sm:ps-2">
              <section className="min-w-0 max-w-full" aria-label="فیلترهای آگهی">
                <HorizontalChipsSlider syncKey={mobileChips.map((c) => c.id).join('|')}>
                  <HorizontalChipsSliderSlide key="filter-entry">
                    <button
                      type="button"
                      onClick={() => setIsMobileFiltersOpen(true)}
                      className={cn(
                        'inline-flex h-10 items-center gap-1.5 rounded-full border border-border/85 bg-muted/45 px-3.5 text-[13px] font-bold text-foreground shadow-sm',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                      )}
                    >
                      <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden />
                      <span>فیلتر</span>
                    </button>
                  </HorizontalChipsSliderSlide>
                  <HorizontalChipsSliderSlide key="category-entry">
                    <button
                      type="button"
                      onClick={() => setIsMobileCategoryOpen(true)}
                      className={cn(
                        'inline-flex h-10 items-center gap-1.5 rounded-full border border-border/85 bg-muted/45 px-3.5 text-[13px] font-bold text-foreground shadow-sm',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                      )}
                    >
                      <Shapes className="h-4 w-4 shrink-0" aria-hidden />
                      <span>دسته‌بندی‌ها</span>
                    </button>
                  </HorizontalChipsSliderSlide>
                  <HorizontalChipsSliderSlide key="location-entry">
                    <button
                      type="button"
                      onClick={() => setIsMobileLocationOpen(true)}
                      className={cn(
                        'inline-flex h-10 items-center gap-1.5 rounded-full border border-border/85 bg-muted/45 px-3.5 text-[13px] font-bold text-foreground shadow-sm',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                      )}
                    >
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                      <span>شهر/استان</span>
                    </button>
                  </HorizontalChipsSliderSlide>
                  {mobileChips.map((chip) => (
                    <HorizontalChipsSliderSlide key={chip.id}>
                      <span className="inline-flex h-10 items-center gap-1 rounded-full border border-border/85 bg-muted/45 py-0 pe-0.5 ps-2.5 text-[13px] font-semibold text-foreground shadow-sm">
                        <span className="max-w-[min(240px,58vw)] truncate">{chip.label}</span>
                        <Link
                          href={chip.href}
                          className={cn(
                            'flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors',
                            'hover:bg-destructive/10 hover:text-destructive',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                          )}
                          aria-label={chip.ariaRemove}
                        >
                          <X className="size-4" aria-hidden />
                        </Link>
                      </span>
                    </HorizontalChipsSliderSlide>
                  ))}
                </HorizontalChipsSlider>
              </section>
            </div>
          </BrowseResultsToolbar>
          <div
            ref={mobileResultsScrollRef}
            className="listings-results-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] [-webkit-overflow-scrolling:touch]"
          >
            <ListingsInfiniteScroll
              initialListings={listings}
              initialMeta={meta}
              query={query}
              fetchQuery={fetchQuery}
              intersectionRootRef={mobileResultsScrollRef}
            />
          </div>
        </div>

        <div className="hidden min-h-0 flex-1 lg:flex">
          <BrowseListingBody
            className="min-h-0 flex-1 gap-3 lg:gap-4"
            resultsScrollRef={desktopResultsScrollRef}
            filters={filters}
            toolbar={
              <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
                <div className="flex min-w-0 max-w-full flex-1 flex-nowrap items-center justify-end gap-x-2 gap-y-2 ps-1 sm:ps-2 md:ps-2.5">
                  <div className="min-w-0 max-w-full min-h-0 flex-[1_1_0%] basis-0 overflow-hidden">
                    <ListingsAppliedFilterChips query={query} />
                  </div>
                  <div className="inline-flex shrink-0 items-center">
                    <MinimalSortSelect<CatalogListingSort>
                      ariaLabel="مرتب‌سازی آگهی‌ها"
                      options={CATALOG_LISTING_SORT_OPTIONS}
                      value={sortSelectValue}
                      onChange={(next) => {
                        router.push(catalogFilterHref(query, { sort: next }));
                      }}
                    />
                  </div>
                </div>
              </BrowseResultsToolbar>
            }
          >
            <ListingsInfiniteScroll
              initialListings={listings}
              initialMeta={meta}
              query={query}
              fetchQuery={fetchQuery}
              intersectionRootRef={desktopResultsScrollRef}
            />
          </BrowseListingBody>
        </div>
      </BrowseContainer>
      <ListingsMobileFiltersPage
        query={query}
        open={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
      />
      <Modal open={isMobileCategoryOpen} onOpenChange={setIsMobileCategoryOpen}>
        <ModalContent
          className="max-h-[90vh] overflow-hidden p-0"
          showCloseButton
          aria-describedby={undefined}
        >
          <ModalHeader className="border-b border-border px-4 py-3">
            <ModalTitle className="text-base">انتخاب دسته‌بندی</ModalTitle>
          </ModalHeader>
          <div className="max-h-[calc(90vh-64px)] overflow-y-auto p-4">
            {isLoadingCategories ? (
              <BrowseFilterCategoryTreeSkeleton rows={9} compact />
            ) : isCategoriesError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center text-[13px] text-destructive">
                بارگذاری دسته‌ها ناموفق بود.
                <button
                  type="button"
                  className="mt-2 w-full rounded-md border border-border bg-background py-2 text-[13px] font-semibold text-foreground"
                  onClick={() => refetch()}
                >
                  تلاش مجدد
                </button>
              </div>
            ) : (
              <BrowseFilterCategoryTree
                compact
                categories={categories}
                selectedCategoryId={query.categoryId}
                onSelectCategory={(cat) => {
                  router.push(
                    catalogFilterHref(query, { categoryId: cat.id, categoryName: cat.name })
                  );
                  setIsMobileCategoryOpen(false);
                }}
                onClearCategory={() => {
                  router.push(
                    catalogFilterHref(query, { categoryId: undefined, categoryName: undefined })
                  );
                  setIsMobileCategoryOpen(false);
                }}
              />
            )}
          </div>
        </ModalContent>
      </Modal>
      <Modal open={isMobileLocationOpen} onOpenChange={setIsMobileLocationOpen}>
        <ModalContent
          className="max-h-[82vh] overflow-hidden p-0 max-md:max-h-[78vh]"
          showCloseButton={false}
          aria-describedby={undefined}
        >
          <ModalHeader className="border-b border-border px-4 py-3">
            <div className="grid grid-cols-[1fr_auto] items-center gap-2">
              <ModalTitle className="text-base">انتخاب شهر و استان</ModalTitle>
              <button
                type="button"
                onClick={() => setIsMobileLocationOpen(false)}
                aria-label="بستن"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </ModalHeader>
          <div className="max-h-[calc(82vh-124px)] overflow-y-auto p-4 max-md:max-h-[calc(78vh-124px)]">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileLocationOpen(false);
                  setIsProvincePickerOpen(true);
                }}
                className="flex h-11 w-full items-center justify-between rounded-lg border border-border/85 bg-background px-3 text-sm"
              >
                <span className="font-bold text-foreground">استان</span>
                <span className="mx-2 min-w-0 flex-1 truncate text-end text-muted-foreground">
                  {quickProvinceName?.trim() || 'انتخاب استان'}
                </span>
                <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileLocationOpen(false);
                  setIsCityPickerOpen(true);
                }}
                disabled={!quickProvince}
                className="flex h-11 w-full items-center justify-between rounded-lg border border-border/85 bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="font-bold text-foreground">شهر</span>
                <span className="mx-2 min-w-0 flex-1 truncate text-end text-muted-foreground">
                  {quickCityName?.trim() ||
                    (quickProvince ? 'انتخاب شهر' : 'ابتدا استان را انتخاب کنید')}
                </span>
                <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            </div>
          </div>
          <ModalFooter className="mt-0 border-t border-border px-4 py-3">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => {
                router.push(
                  catalogFilterHref(query, {
                    province: undefined,
                    provinceName: undefined,
                    city: undefined,
                    cityName: undefined,
                  })
                );
                setIsMobileLocationOpen(false);
              }}
            >
              حذف فیلتر
            </Button>
            <Button
              type="button"
              className="w-full sm:w-auto"
              onClick={() => {
                router.push(
                  catalogFilterHref(query, {
                    province: quickProvince || undefined,
                    provinceName: quickProvinceName?.trim() ? quickProvinceName : undefined,
                    city: quickCity || undefined,
                    cityName: quickCityName?.trim() ? quickCityName : undefined,
                  })
                );
                setIsMobileLocationOpen(false);
              }}
            >
              اعمال
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal
        open={isProvincePickerOpen}
        onOpenChange={(next) => {
          setIsProvincePickerOpen(next);
          if (!next) setIsMobileLocationOpen(true);
        }}
      >
        <ModalContent
          className="min-h-[45vh] max-h-[82vh] overflow-hidden p-0 max-md:min-h-[40vh] max-md:max-h-[78vh]"
          showCloseButton={false}
          aria-describedby={undefined}
        >
          <ModalHeader className="border-b border-border px-4 py-3">
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsProvincePickerOpen(false);
                  setIsMobileLocationOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"
              >
                <ChevronRight className="h-4 w-4" />
                بازگشت
              </button>
              <ModalTitle className="text-base text-center">انتخاب استان</ModalTitle>
              <button
                type="button"
                onClick={() => setIsProvincePickerOpen(false)}
                aria-label="بستن"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </ModalHeader>
          <div className="max-h-[calc(82vh-64px)] overflow-y-auto p-4 max-md:max-h-[calc(78vh-64px)]">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={provinceSearch}
                onChange={(e) => setProvinceSearch(e.target.value)}
                placeholder="جستجو استان"
                className="h-10 w-full rounded-md border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:border-primary"
              />
            </div>
            <div className="space-y-1">
              {isLoadingProvinces ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  در حال بارگذاری...
                </div>
              ) : filteredProvinces.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  استانی پیدا نشد.
                </div>
              ) : (
                filteredProvinces.map((item) => (
                  <button
                    key={String(item.id)}
                    type="button"
                    onClick={() => {
                      setQuickProvince(String(item.id));
                      setQuickProvinceName(item.name);
                      setQuickCity('');
                      setQuickCityName(undefined);
                      setProvinceSearch('');
                      setIsProvincePickerOpen(false);
                      setIsMobileLocationOpen(true);
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2 py-2 text-start text-sm hover:bg-muted/50"
                  >
                    <span className="truncate">{item.name}</span>
                    {quickProvince === String(item.id) ? (
                      <span className="text-xs font-bold text-primary">انتخاب‌شده</span>
                    ) : null}
                  </button>
                ))
              )}
            </div>
          </div>
        </ModalContent>
      </Modal>
      <Modal
        open={isCityPickerOpen}
        onOpenChange={(next) => {
          setIsCityPickerOpen(next);
          if (!next) setIsMobileLocationOpen(true);
        }}
      >
        <ModalContent
          className="min-h-[45vh] max-h-[82vh] overflow-hidden p-0 max-md:min-h-[40vh] max-md:max-h-[78vh]"
          showCloseButton={false}
          aria-describedby={undefined}
        >
          <ModalHeader className="border-b border-border px-4 py-3">
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCityPickerOpen(false);
                  setIsMobileLocationOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground"
              >
                <ChevronRight className="h-4 w-4" />
                بازگشت
              </button>
              <ModalTitle className="text-base text-center">انتخاب شهر</ModalTitle>
              <button
                type="button"
                onClick={() => setIsCityPickerOpen(false)}
                aria-label="بستن"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </ModalHeader>
          <div className="max-h-[calc(82vh-64px)] overflow-y-auto p-4 max-md:max-h-[calc(78vh-64px)]">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="جستجو شهر"
                className="h-10 w-full rounded-md border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:border-primary"
              />
            </div>
            <div className="space-y-1">
              {!quickProvince ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  ابتدا استان را انتخاب کنید.
                </div>
              ) : isLoadingCities ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  در حال بارگذاری...
                </div>
              ) : filteredCities.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">شهری پیدا نشد.</div>
              ) : (
                filteredCities.map((item) => (
                  <button
                    key={String(item.id)}
                    type="button"
                    onClick={() => {
                      setQuickCity(String(item.id));
                      setQuickCityName(item.name);
                      setCitySearch('');
                      setIsCityPickerOpen(false);
                      setIsMobileLocationOpen(true);
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2 py-2 text-start text-sm hover:bg-muted/50"
                  >
                    <span className="truncate">{item.name}</span>
                    {quickCity === String(item.id) ? (
                      <span className="text-xs font-bold text-primary">انتخاب‌شده</span>
                    ) : null}
                  </button>
                ))
              )}
            </div>
          </div>
        </ModalContent>
      </Modal>
    </BrowsePageShell>
  );
}
