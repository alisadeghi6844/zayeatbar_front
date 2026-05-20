'use client';

import { useSaleAdEditMode } from '@/features/post-ad/hooks/use-sale-ad-edit-mode';
import { useSaleAdStore } from '@/features/post-ad/store/sale-ad-store';
import {
  listingAdDescriptionHint,
  listingAdDescriptionPlaceholder,
  listingAdQuantityLabel,
  listingAdQuantityPlaceholder,
  listingAdShellTitle,
} from '@/features/post-ad/utils/listing-ad-copy';
import { getListingAdFormBackNav } from '@/features/post-ad/utils/sale-ad-back-nav';
import {
  INVALID_FIELD_CLASS,
  saleAdStepTwoSchema,
  useSaleAdStepForm,
} from '@/features/post-ad/validation/sale-ad-form-validation';
import { useCategoryAttributes } from '@/hooks';
import { ProvinceCitySelect } from '@/shared/components/common/province-city-select';
import { ValidatedInput, ValidatedTextarea } from '@/shared/components/common/validated-input';
import { LISTING_QUANTITY_UNIT_OPTIONS, SALE_AD_STEPS } from '@/shared/constants/sale-ad';
import { AppSelect, type SelectOption } from '@/shared/ui/select';
import { type CategoryAttribute, ListingQuantityUnit } from '@/types';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { cn } from '@/utils';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useListingAdType } from './listing-ad-type-context';
import { PostAdFormShell } from './post-ad-form-shell';

function SectionTitle({ children, first = false }: { children: React.ReactNode; first?: boolean }) {
  return (
    <h3
      className={cn(
        'mb-5 border-b border-border pb-3 text-lg font-bold text-foreground max-md:mb-5',
        first ? 'mt-0' : 'mt-8 max-md:mt-8'
      )}
    >
      {children}
    </h3>
  );
}

function FeatureInput({
  field,
  value,
  onChange,
  errorMessage,
}: {
  field: CategoryAttribute;
  value: string | number | boolean | null | undefined;
  onChange: (value: string | number | boolean) => void;
  errorMessage?: string;
}) {
  if (field.type === 'SELECT') {
    const options: SelectOption[] = field.options.map((option) => ({
      value: option.value,
      label: option.label,
    }));
    const selected = options.find((option) => option.value === value) ?? null;
    return (
      <AppSelect
        options={options}
        value={selected}
        onChange={(selectedOption) => onChange(selectedOption?.value ?? '')}
        placeholder="انتخاب کنید"
        isClearable
        invalid={Boolean(errorMessage)}
        errorMessage={errorMessage}
      />
    );
  }
  if (field.type === 'BOOLEAN') {
    return (
      <div className="space-y-1">
        <div
          className={cn(
            'flex h-12 items-center justify-between rounded-md border border-border bg-background px-4 text-[15px] text-foreground',
            errorMessage && INVALID_FIELD_CLASS
          )}
        >
          <span className={cn(errorMessage && 'text-destructive')}>بله / خیر</span>
          <Input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className={cn(
              'h-4 w-4 cursor-pointer border-border p-0 shadow-none accent-primary',
              errorMessage && 'border-destructive'
            )}
          />
        </div>
        {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Input
        type={field.type === 'NUMBER' ? 'number' : 'text'}
        value={value === null || value === undefined ? '' : String(value)}
        onChange={(e) =>
          onChange(field.type === 'NUMBER' ? Number(e.target.value) : e.target.value)
        }
        className={cn(
          'h-12 rounded-md border-border text-[15px]',
          errorMessage && INVALID_FIELD_CLASS
        )}
      />
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  );
}

type SaleAdStepTwoProps = {
  onNext: () => void;
  onPrevious: () => void;
};

function getDynamicAttributeError(field: CategoryAttribute, rawValue: unknown): string | null {
  if (!field.isRequired) return null;
  if (field.type === 'BOOLEAN') return null;

  if (field.type === 'NUMBER') {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
      return `${field.name} الزامی است`;
    }
    if (Number.isNaN(Number(rawValue))) return `${field.name} معتبر نیست`;
    return null;
  }

  const normalizedValue = String(rawValue ?? '').trim();
  if (!normalizedValue) return `${field.name} الزامی است`;
  return null;
}

export function SaleAdStepTwo({ onNext, onPrevious }: SaleAdStepTwoProps) {
  const isEdit = useSaleAdEditMode();
  const listingType = useListingAdType();
  const {
    categoryId,
    quantity,
    unit,
    province,
    city,
    attributes,
    setQuantity,
    setUnit,
    setProvince,
    setCity,
    description,
    setDescription,
    setAttributeValue,
    maxCompletedStep,
  } = useSaleAdStore();
  const { data: categoryAttributes = [] } = useCategoryAttributes(categoryId);
  const form = useSaleAdStepForm(saleAdStepTwoSchema, {
    quantity,
    unit,
    province,
    city,
    description,
  });
  const {
    formState: { errors },
    setValue,
    reset,
    handleSubmit,
    handleInvalidSubmit,
    notifyValidationError,
  } = form;
  const [attributeErrors, setAttributeErrors] = useState<Record<string, string>>({});

  const hasDynamicAttributes = categoryAttributes.length > 0;
  useEffect(() => {
    reset({ quantity, unit, province, city, description });
  }, [quantity, unit, province, city, description, reset]);

  const validateDynamicAttributes = useCallback(() => {
    const nextAttributeErrors: Record<string, string> = {};
    for (const field of categoryAttributes) {
      const errorMessage = getDynamicAttributeError(field, attributes[field.id]);
      if (errorMessage) nextAttributeErrors[field.id] = errorMessage;
    }
    setAttributeErrors(nextAttributeErrors);
    return nextAttributeErrors;
  }, [attributes, categoryAttributes]);

  const handleNext = handleSubmit(() => {
    const nextAttributeErrors = validateDynamicAttributes();
    if (Object.keys(nextAttributeErrors).length > 0) {
      notifyValidationError();
      return;
    }
    onNext();
  }, handleInvalidSubmit);

  return (
    <PostAdFormShell
      title={listingAdShellTitle(isEdit, listingType)}
      backNav={getListingAdFormBackNav(listingType)}
      currentStep={2}
      completedSteps={maxCompletedStep >= 2 ? [1, 2] : [1]}
      steps={SALE_AD_STEPS}
    >
      {hasDynamicAttributes ? (
        <>
          <SectionTitle first>ویژگی‌های تکمیلی</SectionTitle>
          <div className="grid grid-cols-1 gap-6 max-md:gap-8 md:grid-cols-2">
            {categoryAttributes.map((field) => (
              <div key={field.id} className="space-y-3 max-md:space-y-4">
                <p className="text-[15px] font-semibold text-foreground">
                  {field.name}
                  {field.isRequired ? <span className="mr-1 text-destructive">*</span> : null}
                </p>
                <FeatureInput
                  field={field}
                  value={attributes[field.id]}
                  onChange={(value) => {
                    setAttributeValue(field.id, value);
                    const errorMessage = getDynamicAttributeError(field, value);
                    setAttributeErrors((prev) => {
                      const next = { ...prev };
                      if (errorMessage) next[field.id] = errorMessage;
                      else delete next[field.id];
                      return next;
                    });
                  }}
                  errorMessage={attributeErrors[field.id]}
                />
              </div>
            ))}
          </div>
        </>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6 max-md:mt-8 max-md:gap-8 md:grid-cols-2">
        <div className="space-y-3 max-md:space-y-5 md:col-span-2">
          <div className="grid grid-cols-12 gap-3 max-md:gap-5 max-sm:grid-cols-1">
            <div className="col-span-6 space-y-2 max-md:space-y-4 max-sm:col-span-1">
              <p className="text-[15px] font-semibold text-foreground">
                {listingAdQuantityLabel(listingType)}{' '}
                <span className="mr-1 text-destructive">*</span>
              </p>
              <ValidatedInput
                type="number"
                inputMode="numeric"
                placeholder={listingAdQuantityPlaceholder(listingType)}
                className="h-12 rounded-md border-border text-[15px]"
                value={quantity}
                errorMessage={errors.quantity ? String(errors.quantity.message) : undefined}
                aria-label="مقدار"
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setQuantity(nextValue);
                  setValue('quantity', nextValue, { shouldValidate: true });
                }}
              />
            </div>
            <div className="col-span-6 space-y-2 max-md:space-y-4 max-sm:col-span-1">
              <p className="text-[15px] font-semibold text-foreground">
                واحد <span className="mr-1 text-destructive">*</span>
              </p>
              <AppSelect
                options={LISTING_QUANTITY_UNIT_OPTIONS}
                value={
                  LISTING_QUANTITY_UNIT_OPTIONS.find((option) => option.value === unit) ?? null
                }
                onChange={(selectedOption) => {
                  const nextUnit = selectedOption?.value ?? ListingQuantityUnit.TON;
                  setUnit(nextUnit);
                  setValue('unit', nextUnit, { shouldValidate: true });
                }}
                isSearchable={false}
                aria-label="واحد مقدار"
                invalid={Boolean(errors.unit)}
                errorMessage={errors.unit ? String(errors.unit.message) : undefined}
              />
            </div>
          </div>
        </div>
      </div>

      <SectionTitle>توضیحات آگهی</SectionTitle>
      <div className="space-y-3 max-md:space-y-5">
        <label htmlFor="ad-description" className="text-[15px] font-semibold text-foreground">
          شرح کامل آگهی <span className="mr-1 text-destructive">*</span>
        </label>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {listingAdDescriptionHint(listingType)}
        </p>
        <ValidatedTextarea
          id="ad-description"
          dir="rtl"
          rows={5}
          placeholder={listingAdDescriptionPlaceholder(listingType)}
          className="min-h-[140px] resize-y rounded-md border-border bg-background px-4 py-3 text-[15px] leading-relaxed"
          value={description}
          errorMessage={errors.description ? String(errors.description.message) : undefined}
          onChange={(e) => {
            const next = e.target.value;
            setDescription(next);
            setValue('description', next, { shouldValidate: true });
          }}
        />
      </div>

      <SectionTitle>موقعیت آگهی</SectionTitle>
      <ProvinceCitySelect
        className="max-md:gap-8"
        province={province}
        city={city}
        onProvinceChange={(value) => {
          setProvince(value);
          setValue('province', value, { shouldValidate: true });
          setValue('city', '', { shouldValidate: true });
        }}
        onCityChange={(value) => {
          setCity(value);
          setValue('city', value, { shouldValidate: true });
        }}
        provinceValid={Boolean(province)}
        cityValid={Boolean(city)}
        provinceError={errors.province ? String(errors.province.message) : undefined}
        cityError={errors.city ? String(errors.city.message) : undefined}
      />

      <div className="mt-10 flex flex-col-reverse gap-3 border-t border-border pt-6 max-md:mt-12 max-md:gap-4 max-md:pt-8 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="h-12 border-border px-8 text-base text-foreground"
          onClick={onPrevious}
        >
          <ArrowRight className="h-5 w-5" />
          مرحله قبل
        </Button>

        <Button
          type="button"
          size="xl"
          className="h-12 px-8 text-base"
          rightIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={handleNext}
        >
          مرحله بعد
        </Button>
      </div>
    </PostAdFormShell>
  );
}
