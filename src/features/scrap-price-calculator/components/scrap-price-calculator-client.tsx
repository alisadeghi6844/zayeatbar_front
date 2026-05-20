'use client';

import { ROUTES } from '@/constants';
import {
  type ScrapPriceEstimate,
  WEIGHT_UNIT_OPTIONS,
  type WeightUnit,
  computeScrapPriceEstimate,
  formatCalculatorToman,
  mapPublicPricesToCalculatorProducts,
} from '@/features/scrap-price-calculator/lib/calculate-scrap-price';
import { useScrapPriceCalculatorForm } from '@/features/scrap-price-calculator/lib/scrap-price-calculator-validation';
import type { PublicPriceCategoryTable } from '@/lib/public-prices-fetch';
import { ProvinceCitySelect } from '@/shared/components/common/province-city-select';
import { ValidatedInput } from '@/shared/components/common/validated-input';
import { AppSelect, type SelectOption } from '@/shared/ui/select';
import { BoxSelect, Calculator, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';

const CALCULATOR_IMAGE_SRC = '/images/calculateImag.png';

type ScrapPriceCalculatorClientProps = {
  priceGroups: PublicPriceCategoryTable[];
};

function fieldErrorMessage(message: unknown): string | undefined {
  return message ? String(message) : undefined;
}

export function ScrapPriceCalculatorClient({ priceGroups }: ScrapPriceCalculatorClientProps) {
  const products = useMemo(() => mapPublicPricesToCalculatorProducts(priceGroups), [priceGroups]);

  const productOptions = useMemo<SelectOption[]>(
    () =>
      products.map((item) => ({
        value: item.key,
        label: item.productName,
      })),
    [products]
  );

  const weightUnitOptions = useMemo<SelectOption<WeightUnit>[]>(
    () => WEIGHT_UNIT_OPTIONS.map((item) => ({ value: item.value, label: item.label })),
    []
  );

  const {
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
    handleSubmit,
    handleInvalidSubmit,
  } = useScrapPriceCalculatorForm();

  const productKey = watch('productKey');
  const weightUnit = watch('weightUnit');
  const weight = watch('weight');
  const province = watch('province');
  const city = watch('city');

  const [estimate, setEstimate] = useState<ScrapPriceEstimate | null>(null);
  const [hasCalculated, setHasCalculated] = useState(false);

  const resetEstimate = () => {
    setHasCalculated(false);
    setEstimate(null);
  };

  const handleCalculate = handleSubmit((values) => {
    clearErrors('productKey');
    const product = products.find((item) => item.key === values.productKey);
    if (!product) {
      setError('productKey', { type: 'manual', message: 'نوع ضایعات را انتخاب کنید' });
      return;
    }

    const result = computeScrapPriceEstimate({
      retailMin: product.retailMin,
      retailMax: product.retailMax,
      weight: Number(values.weight),
      unit: values.weightUnit,
    });

    if (!result) {
      setError('productKey', {
        type: 'manual',
        message: 'برای این محصول در حال حاضر قیمت معتبری ثبت نشده است',
      });
      setEstimate(null);
      setHasCalculated(true);
      return;
    }

    setEstimate(result);
    setHasCalculated(true);
  }, handleInvalidSubmit);

  const displayAmount = hasCalculated ? (estimate?.totalToman ?? 0) : 0;
  const statusMessage = !hasCalculated
    ? 'منتظر ورود اطلاعات...'
    : estimate
      ? estimate.statusMessage
      : 'قیمت برای این ترکیب در دسترس نیست';

  return (
    <section aria-labelledby="scrap-calculator-heading">
      <div className="relative mb-5 text-center sm:mb-6">
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 left-1/2 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/20 blur-[100px]"
        />
        <h1
          id="scrap-calculator-heading"
          className="text-xl font-black leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          ارزش واقعی ضایعاتت رو <span className="text-primary">دقیق</span> حساب کن!
        </h1>
      </div>

      <form
        noValidate
        onSubmit={handleCalculate}
        className="relative z-10 flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-background shadow-2xl shadow-black/5 md:rounded-[2.5rem] lg:flex-row"
      >
        <div className="relative flex-1 p-4 md:p-6 lg:p-10">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground md:mb-4 md:gap-3 md:text-2xl">
            <BoxSelect className="size-5 shrink-0 text-primary md:size-7" aria-hidden />
            مشخصات بار شما
          </h2>

          <div className="space-y-3 md:space-y-4">
            <div className="space-y-1.5 md:space-y-2">
              <label
                htmlFor="scrap-product"
                className="text-xs font-semibold text-foreground md:text-[15px]"
              >
                نوع ضایعات <span className="mr-1 text-destructive">*</span>
              </label>
              <AppSelect
                inputId="scrap-product"
                options={productOptions}
                value={productOptions.find((o) => o.value === productKey) ?? null}
                onChange={(option) => {
                  const next = option?.value ?? '';
                  setValue('productKey', next, { shouldValidate: true });
                  clearErrors('productKey');
                  resetEstimate();
                }}
                placeholder="مثلاً: مس کابلی، آهن قراضه"
                isLoading={!productOptions.length}
                isDisabled={!productOptions.length}
                controlPointer
                compact
                invalid={Boolean(errors.productKey)}
                errorMessage={fieldErrorMessage(errors.productKey?.message)}
                aria-label="نوع ضایعات"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 md:gap-4">
              <div className="min-w-0 space-y-1.5 md:space-y-2">
                <label
                  htmlFor="scrap-weight-unit"
                  className="text-xs font-semibold text-foreground md:text-[15px]"
                >
                  واحد وزن <span className="mr-1 text-destructive">*</span>
                </label>
                <AppSelect<WeightUnit>
                  inputId="scrap-weight-unit"
                  options={weightUnitOptions}
                  value={weightUnitOptions.find((o) => o.value === weightUnit) ?? null}
                  onChange={(option) => {
                    const next = option?.value ?? 'kg';
                    setValue('weightUnit', next, { shouldValidate: true });
                    resetEstimate();
                  }}
                  placeholder="کیلوگرم یا تن"
                  controlPointer
                  compact
                  invalid={Boolean(errors.weightUnit)}
                  errorMessage={fieldErrorMessage(errors.weightUnit?.message)}
                  aria-label="واحد وزن"
                />
              </div>

              <div className="min-w-0 space-y-1.5 md:space-y-2">
                <label
                  htmlFor="scrap-weight-value"
                  className="text-xs font-semibold text-foreground md:text-[15px]"
                >
                  مقدار وزن <span className="mr-1 text-destructive">*</span>
                </label>
                <ValidatedInput
                  id="scrap-weight-value"
                  type="text"
                  inputMode="decimal"
                  value={weight}
                  onChange={(event) => {
                    const next = event.target.value.replace(/[^\d.]/g, '');
                    setValue('weight', next, { shouldValidate: true });
                    resetEstimate();
                  }}
                  placeholder="مثلاً ۵۰۰"
                  className="h-9 rounded-md border-border text-sm md:h-10"
                  errorMessage={fieldErrorMessage(errors.weight?.message)}
                  aria-label="مقدار وزن"
                />
              </div>
            </div>

            <ProvinceCitySelect
              idPrefix="scrap"
              province={province}
              city={city}
              onProvinceChange={(value) => {
                setValue('province', value, { shouldValidate: true });
                setValue('city', '', { shouldValidate: true });
                resetEstimate();
              }}
              onCityChange={(value) => {
                setValue('city', value, { shouldValidate: true });
                resetEstimate();
              }}
              provinceValid={Boolean(province)}
              cityValid={Boolean(city)}
              provinceError={fieldErrorMessage(errors.province?.message)}
              cityError={fieldErrorMessage(errors.city?.message)}
              className="grid-cols-2 gap-2.5 max-sm:grid-cols-2 md:gap-4 [&_label]:text-xs [&_label]:md:text-[13px]"
            />
          </div>

          <button
            type="submit"
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 md:mt-8 md:gap-2 md:rounded-2xl md:py-5 md:text-lg md:shadow-xl md:shadow-primary/25 md:hover:-translate-y-1"
          >
            <Calculator className="size-4 md:size-6" aria-hidden />
            شروع محاسبه
          </button>

          <p className="mt-3 text-center text-[11px] text-muted-foreground md:mt-4 md:text-xs">
            برای مشاهدهٔ جدول کامل نرخ‌ها{' '}
            <Link href={ROUTES.PRICES} className="font-semibold text-primary hover:underline">
              قیمت‌های روز ضایعات
            </Link>{' '}
            را ببینید.
          </p>
        </div>

        <aside
          className="relative flex w-full flex-col-reverse items-center justify-center overflow-hidden border-t border-border bg-secondary/50 p-4 md:p-6 lg:w-[480px] lg:flex-col lg:border-t-0 lg:border-r lg:p-8"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="relative z-10 mt-4 h-36 w-36 md:mt-6 md:h-56 md:w-56 lg:mt-0 lg:mb-8 lg:h-72 lg:w-72">
            <div aria-hidden className="absolute inset-0 rounded-full bg-primary/20 blur-3xl" />
            <Image
              src={CALCULATOR_IMAGE_SRC}
              alt="تصویر محاسبه قیمت ضایعات — وانت بار ضایعات و ماشین‌حساب"
              width={576}
              height={576}
              className="relative h-full w-full object-contain drop-shadow-2xl"
              priority
            />
          </div>

          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/40 bg-background/90 p-3.5 shadow-lg backdrop-blur-xl md:rounded-3xl md:p-5 md:shadow-2xl lg:p-6">
            <span className="absolute -top-2 -right-2 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-bold text-white shadow md:-top-3 md:-right-3 md:px-3 md:py-1 md:text-xs">
              بروزرسانی زنده
            </span>
            <h3 className="mb-2 flex items-center justify-center gap-1.5 text-xs font-bold text-muted-foreground md:mb-4 md:gap-2 md:text-sm">
              <Sparkles className="size-3.5 text-yellow-500 md:size-[18px]" aria-hidden />
              تخمین سیستم
            </h3>
            <div className="text-center">
              <div className="mb-1 flex items-center justify-center gap-1 md:mb-2 md:gap-2">
                <span className="text-2xl font-black text-foreground md:text-4xl lg:text-5xl">
                  {formatCalculatorToman(displayAmount)}
                </span>
                <span className="text-sm font-bold text-muted-foreground md:text-lg lg:text-xl">
                  تومان
                </span>
              </div>
              <div className="mt-1 inline-block rounded-md bg-secondary/50 px-2 py-1 text-[11px] font-medium text-muted-foreground md:mt-2 md:rounded-lg md:px-3 md:py-1.5 md:text-xs">
                {statusMessage}
              </div>
              {estimate && hasCalculated ? (
                <p className="mt-2 text-[11px] text-muted-foreground md:mt-3 md:text-xs">
                  نرخ پایه: {formatCalculatorToman(estimate.pricePerKg)} تومان به ازای هر کیلوگرم
                </p>
              ) : null}
            </div>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute top-10 left-10 h-20 w-20 rounded-full bg-primary/10 blur-xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-10 bottom-10 h-32 w-32 rounded-full bg-orange-500/10 blur-2xl"
          />
        </aside>
      </form>
    </section>
  );
}
