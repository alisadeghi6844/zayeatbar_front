import { useSaleAdStepForm } from '@/features/post-ad/validation/sale-ad-form-validation';
import type { InferType } from 'yup';
import * as yup from 'yup';
import type { WeightUnit } from './calculate-scrap-price';

export const scrapPriceCalculatorSchema = yup.object({
  productKey: yup.string().trim().required('نوع ضایعات را انتخاب کنید'),
  weightUnit: yup
    .mixed<WeightUnit>()
    .oneOf(['kg', 'ton'], 'واحد وزن معتبر نیست')
    .required('واحد وزن را انتخاب کنید'),
  weight: yup
    .string()
    .trim()
    .required('مقدار وزن الزامی است')
    .test('is-number', 'مقدار وزن معتبر نیست', (value) => !value || !Number.isNaN(Number(value)))
    .test('is-positive', 'مقدار وزن باید بیشتر از صفر باشد', (value) => Number(value) > 0),
  province: yup.string().trim().required('استان را انتخاب کنید'),
  city: yup.string().trim().required('شهر را انتخاب کنید'),
});

export type ScrapPriceCalculatorValues = InferType<typeof scrapPriceCalculatorSchema>;

const defaultValues: ScrapPriceCalculatorValues = {
  productKey: '',
  weightUnit: 'kg',
  weight: '',
  province: '',
  city: '',
};

export function useScrapPriceCalculatorForm() {
  return useSaleAdStepForm(scrapPriceCalculatorSchema, defaultValues);
}
