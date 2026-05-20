import { useSaleAdEditMode } from '@/features/post-ad/hooks/use-sale-ad-edit-mode';
import { useSaleAdStore } from '@/features/post-ad/store/sale-ad-store';
import {
  listingAdShellTitle,
  listingAdTitlePlaceholder,
} from '@/features/post-ad/utils/listing-ad-copy';
import { getListingAdFormBackNav } from '@/features/post-ad/utils/sale-ad-back-nav';
import {
  saleAdStepOneSchema,
  useSaleAdStepForm,
} from '@/features/post-ad/validation/sale-ad-form-validation';
import { useClientCategories } from '@/hooks';
import { CategoryField } from '@/shared/components/common/category-field';
import { ValidatedInput } from '@/shared/components/common/validated-input';
import { SALE_AD_STEPS } from '@/shared/constants/sale-ad';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { useListingAdType } from './listing-ad-type-context';
import { PostAdFormShell } from './post-ad-form-shell';

type SaleAdStepOneProps = {
  onNext: () => void;
};

export function SaleAdStepOne({ onNext }: SaleAdStepOneProps) {
  const isEdit = useSaleAdEditMode();
  const listingType = useListingAdType();
  const { data: categories = [] } = useClientCategories();
  const {
    title,
    setTitle,
    categoryId,
    categoryPath,
    setCategory,
    maxCompletedStep,
    isActive,
    setIsActive,
  } = useSaleAdStore();
  const form = useSaleAdStepForm(saleAdStepOneSchema, {
    title,
    categoryId,
  });
  const {
    formState: { errors },
    setValue,
    reset,
    handleSubmit,
    handleInvalidSubmit,
  } = form;

  useEffect(() => {
    reset({ title, categoryId });
  }, [title, categoryId, reset]);

  const handleNext = handleSubmit(() => onNext(), handleInvalidSubmit);

  return (
    <PostAdFormShell
      title={listingAdShellTitle(isEdit, listingType)}
      backNav={getListingAdFormBackNav(listingType)}
      currentStep={1}
      completedSteps={maxCompletedStep >= 1 ? [1] : []}
      steps={SALE_AD_STEPS}
    >
      <div className="space-y-4 max-md:space-y-8 md:space-y-6">
        <div className="space-y-2 max-md:space-y-4 md:space-y-3">
          <label
            htmlFor="ad-title"
            className="text-[13px] font-semibold text-foreground max-md:text-[12px] md:text-[15px]"
          >
            عنوان آگهی <span className="mr-1 text-destructive">*</span>
          </label>
          <ValidatedInput
            id="ad-title"
            placeholder={listingAdTitlePlaceholder(listingType)}
            className="h-10 rounded-md border-border bg-background px-3 text-[14px] max-md:text-[13px] md:h-12 md:px-4 md:text-[15px]"
            value={title}
            errorMessage={errors.title ? String(errors.title.message) : undefined}
            onChange={(e) => {
              const nextValue = e.target.value;
              setTitle(nextValue);
              setValue('title', nextValue, { shouldValidate: true });
            }}
          />
        </div>

        <CategoryField
          variant="compact"
          categories={categories}
          selectedCategoryId={categoryId}
          selectedCategoryPath={categoryPath}
          onSelectCategory={(category, path) => {
            setCategory(category.id, path);
            setValue('categoryId', category.id, { shouldValidate: true });
          }}
          onClear={() => {
            setCategory('', []);
            setValue('categoryId', '', { shouldValidate: true });
          }}
        />
        {errors.categoryId ? (
          <p className="-mt-4 text-sm text-destructive max-md:mt-2">
            {String(errors.categoryId.message)}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3 max-md:gap-2.5 max-md:p-2.5 sm:flex-row sm:items-center sm:justify-between md:rounded-xl md:p-4">
          <div>
            <p className="text-[13px] font-semibold text-foreground max-md:text-[12px] md:text-[15px]">
              آگهی فعال
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground max-md:leading-snug md:mt-1 md:text-xs">
              اگر غیرفعال باشد، آگهی در فهرست‌ها برای بازدیدکنندگان نمایش داده نمی‌شود.
            </p>
          </div>
          <label
            htmlFor="is-active-checkbox"
            className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground"
          >
            <Input
              id="is-active-checkbox"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 cursor-pointer border-border accent-primary"
            />
            نمایش فعال
          </label>
        </div>
      </div>

      <div className="mt-10 flex flex-col-reverse gap-3 border-t border-border pt-6 max-md:mt-12 max-md:gap-4 max-md:pt-8 sm:flex-row sm:items-center sm:justify-between">
        <Button
          asChild
          variant="outline"
          size="xl"
          className="h-12 border-border px-8 text-base text-foreground"
        >
          <Link href={getListingAdFormBackNav(listingType).href}>بازگشت</Link>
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
