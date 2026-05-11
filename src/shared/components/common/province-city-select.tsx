'use client';

import { config } from '@/config';
import { AppSelect, type SelectOption } from '@/shared/ui/select';
import { cn } from '@/utils';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

type Province = {
  id: number | string;
  name: string;
  slug: string;
  tel_prefix: string;
};

type City = {
  id: number | string;
  name: string;
  slug: string;
  province_id: number | string;
  county_id: number | string;
};

interface ProvinceCitySelectProps {
  province: string;
  city: string;
  /** آرگومان دوم اختیاری: نام نمایشی برای ذخیره در URL (مثلاً فیلتر کاتالوگ) */
  onProvinceChange: (value: string, displayName?: string) => void;
  onCityChange: (value: string, displayName?: string) => void;
  provinceValid?: boolean;
  cityValid?: boolean;
  provinceError?: string;
  cityError?: string;
  required?: boolean;
  /** ستون کمکی؛ مثلاً تیک «ذخیره در پروفایل» بیرون از چیپ‌ها */
  completionAccessory?: ReactNode;
  /** برای چند نمونه در یک صفحه؛ id نهایی مثلاً `{prefix}-province` */
  idPrefix?: string;
  /** نمایش دکمهٔ پاک‌کردن (ضربدر) داخل سلکت — وقتی `required` نیست */
  clearable?: boolean;
  /**
   * `default`: گرید دو ستونه مثل فرم آگهی.
   * `compact`: یک ستون، سلکت کوتاه‌تر — مناسب سایدبار فیلتر.
   */
  variant?: 'default' | 'compact';
  className?: string;
}

const labelBase = 'text-[13px] font-bold text-foreground';
const labelCompact = 'text-[12px] font-extrabold text-foreground';

const LOCATION_API_BASE_URL = config.api.baseUrl;
let provincesCache: Province[] | null = null;
let provincesRequest: Promise<Province[]> | null = null;

function toArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const maybeData = (payload as { data?: unknown }).data;
    if (Array.isArray(maybeData)) return maybeData as T[];
  }
  return [];
}

export function ProvinceCitySelect({
  province,
  city,
  onProvinceChange,
  onCityChange,
  provinceValid = false,
  provinceError,
  cityError,
  required = true,
  completionAccessory,
  idPrefix,
  variant = 'default',
  className,
  clearable = false,
}: ProvinceCitySelectProps) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(true);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  const selectedProvince = useMemo(
    () => provinces.find((item) => String(item.id) === province) ?? null,
    [provinces, province]
  );

  const provinceOptions = useMemo<SelectOption[]>(
    () => provinces.map((item) => ({ value: String(item.id), label: item.name })),
    [provinces]
  );
  const cityOptions = useMemo<SelectOption[]>(
    () => cities.map((item) => ({ value: String(item.id), label: item.name })),
    [cities]
  );
  const selectedProvinceOption = useMemo(
    () => provinceOptions.find((option) => option.value === province) ?? null,
    [provinceOptions, province]
  );
  const selectedCityOption = useMemo(
    () => cityOptions.find((option) => option.value === city) ?? null,
    [cityOptions, city]
  );

  useEffect(() => {
    let isCancelled = false;

    const fetchProvinces = async () => {
      try {
        if (provincesCache) {
          setProvinces(provincesCache);
          return;
        }

        setIsLoadingProvinces(true);
        if (!provincesRequest) {
          provincesRequest = (async () => {
            const response = await fetch(`${LOCATION_API_BASE_URL}/provinces`);
            if (!response.ok) return [];
            const payload = (await response.json()) as unknown;
            return toArray<Province>(payload);
          })();
        }

        const items = await provincesRequest;
        provincesCache = items;
        if (!isCancelled) setProvinces(items);
      } finally {
        provincesRequest = null;
        if (!isCancelled) setIsLoadingProvinces(false);
      }
    };

    fetchProvinces();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const fetchCities = async () => {
      if (!selectedProvince) {
        setCities([]);
        return;
      }

      try {
        setIsLoadingCities(true);
        const response = await fetch(
          `${LOCATION_API_BASE_URL}/cities?provinceId=${selectedProvince.id}`
        );
        if (!response.ok) {
          if (!isCancelled) setCities([]);
          return;
        }
        const payload = (await response.json()) as unknown;
        if (!isCancelled) setCities(toArray<City>(payload));
      } finally {
        if (!isCancelled) setIsLoadingCities(false);
      }
    };

    fetchCities();

    return () => {
      isCancelled = true;
    };
  }, [selectedProvince]);

  const isCompact = variant === 'compact';
  const [selectMenuPortal] = useState<HTMLElement | null>(() =>
    typeof document !== 'undefined' ? document.body : null
  );

  const provinceSelectId = idPrefix ? `${idPrefix}-province` : 'province-select';
  const citySelectId = idPrefix ? `${idPrefix}-city` : 'city-select';
  const labelClass = isCompact ? labelCompact : labelBase;

  const gridInner = (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={provinceSelectId} className={labelClass}>
          استان {required && <span className="text-destructive me-1">*</span>}
        </label>
        <div className="flex items-center">
          <AppSelect
            options={provinceOptions}
            value={selectedProvinceOption}
            onChange={(option) => {
              onProvinceChange(option?.value ?? '', option?.label);
            }}
            isClearable={clearable && !required}
            isDisabled={isLoadingProvinces}
            isLoading={isLoadingProvinces}
            placeholder={isLoadingProvinces ? 'در حال دریافت استان‌ها...' : 'انتخاب استان'}
            invalid={Boolean(provinceError) || (!provinceValid && required && Boolean(province))}
            errorMessage={provinceError}
            inputId={provinceSelectId}
            compact={isCompact}
            dense={isCompact}
            menuPortalTarget={selectMenuPortal}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={citySelectId} className={labelClass}>
          شهر {required && <span className="text-destructive me-1">*</span>}
        </label>
        <div className="flex items-center">
          <AppSelect
            options={cityOptions}
            value={selectedCityOption}
            onChange={(option) => onCityChange(option?.value ?? '', option?.label)}
            isClearable={clearable && !required && Boolean(selectedProvince)}
            isDisabled={!selectedProvince || isLoadingCities}
            isLoading={isLoadingCities}
            placeholder={
              !selectedProvince
                ? 'ابتدا استان را انتخاب کنید'
                : isLoadingCities
                  ? 'در حال دریافت شهرها...'
                  : 'انتخاب شهر'
            }
            invalid={Boolean(cityError)}
            errorMessage={cityError}
            inputId={citySelectId}
            compact={isCompact}
            dense={isCompact}
            menuPortalTarget={selectMenuPortal}
          />
        </div>
      </div>
    </>
  );

  if (completionAccessory) {
    return (
      <div
        dir="rtl"
        className={cn(
          'flex flex-col gap-4 md:flex-row md:items-center md:gap-6',
          isCompact ? 'gap-3' : undefined,
          className
        )}
      >
        <div
          className={cn(
            'min-w-0 flex-1',
            isCompact ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-5 max-sm:grid-cols-1'
          )}
        >
          {gridInner}
        </div>
        <div className="flex shrink-0 justify-start md:items-center md:self-center">
          {completionAccessory}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        isCompact ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-5 max-sm:grid-cols-1',
        className
      )}
    >
      {gridInner}
    </div>
  );
}
