import { useToast } from '@/hooks';
import { type ListingPriceUnit, ListingQuantityUnit } from '@/types';
import { yupResolver } from '@hookform/resolvers/yup';
import { type FieldErrors, useForm } from 'react-hook-form';
import type { InferType, ObjectSchema } from 'yup';
import * as yup from 'yup';

const SALE_AD_STEP_THREE_PRICE_UNITS = [
  'TOMAN_PER_KILOGRAM',
  'TOMAN_PER_TON',
  'DOLLAR_PER_TON',
  'EURO_PER_TON',
  'TOMAN_PER_NUMBER',
  'DOLLAR_PER_NUMBER',
  'EURO_PER_NUMBER',
] as const satisfies readonly ListingPriceUnit[];

export const INVALID_FIELD_CLASS =
  'border-destructive bg-destructive/10 text-destructive placeholder:text-destructive/70';

export const saleAdStepOneSchema = yup.object({
  title: yup.string().trim().required('عنوان آگهی الزامی است'),
  categoryId: yup.string().trim().required('دسته‌بندی الزامی است'),
});

export const saleAdStepTwoSchema = yup.object({
  quantity: yup
    .string()
    .trim()
    .required('مقدار الزامی است')
    .test('is-number', 'مقدار معتبر نیست', (value) => !value || !Number.isNaN(Number(value)))
    .test('is-positive', 'مقدار باید بیشتر از صفر باشد', (value) => Number(value) > 0),
  unit: yup
    .mixed<ListingQuantityUnit>()
    .oneOf(
      [ListingQuantityUnit.TON, ListingQuantityUnit.KILOGRAM, ListingQuantityUnit.NUMBER],
      'واحد معتبر نیست'
    )
    .required('واحد الزامی است'),
  province: yup.string().trim().required('استان الزامی است'),
  city: yup.string().trim().required('شهر الزامی است'),
  description: yup
    .string()
    .trim()
    .required('توضیحات آگهی الزامی است')
    .min(25, 'توضیحات باید حداقل ۲۵ کاراکتر باشد'),
});

export const saleAdStepThreeSchema = yup.object({
  priceType: yup
    .mixed<'FIXED' | 'NEGOTIABLE' | 'BARTER'>()
    .oneOf(['FIXED', 'NEGOTIABLE', 'BARTER'])
    .required('نوع قیمت الزامی است'),
  priceAmount: yup.string().when('priceType', ([priceType], schema) =>
    priceType === 'FIXED'
      ? schema
          .trim()
          .required('قیمت الزامی است')
          .test('is-number', 'قیمت معتبر نیست', (value) => !value || !Number.isNaN(Number(value)))
          .test('is-positive', 'قیمت باید بیشتر از صفر باشد', (value) => Number(value) > 0)
      : schema.optional()
  ),
  priceUnit: yup
    .mixed<ListingPriceUnit>()
    .when('priceType', ([priceType], schema) =>
      priceType === 'FIXED'
        ? schema.oneOf([...SALE_AD_STEP_THREE_PRICE_UNITS]).required('واحد قیمت الزامی است')
        : schema.optional()
    ),
});

export type SaleAdStepOneValues = InferType<typeof saleAdStepOneSchema>;
export type SaleAdStepTwoValues = InferType<typeof saleAdStepTwoSchema>;
export type SaleAdStepThreeValues = InferType<typeof saleAdStepThreeSchema>;

// biome-ignore lint/suspicious/noExplicitAny: generic yup schema
export function useSaleAdStepForm<TSchema extends ObjectSchema<any>>(
  schema: TSchema,
  defaultValues: InferType<TSchema>
) {
  const { toast } = useToast();
  const form = useForm<InferType<TSchema>>({
    resolver: yupResolver(schema),
    defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const notifyValidationError = () => {
    toast({
      title: 'خطا در اعتبارسنجی فرم',
      description: 'لطفا خطاهای فرم را اصلاح کنید.',
      variant: 'destructive',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInvalidSubmit = (_errors: FieldErrors<InferType<TSchema>>) => {
    notifyValidationError();
  };

  return { ...form, handleInvalidSubmit, notifyValidationError };
}
