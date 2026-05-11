'use client';

import { useToast } from '@/hooks';
import { yupResolver } from '@hookform/resolvers/yup';
import { type FieldErrors, useForm } from 'react-hook-form';
import type { InferType } from 'yup';
import * as yup from 'yup';

function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function normalizeIranMobile(value: string): string {
  const normalized = toEnglishDigits(value).replace(/[^\d+]/g, '');
  if (normalized.startsWith('+98')) return `0${normalized.slice(3)}`;
  if (normalized.startsWith('98')) return `0${normalized.slice(2)}`;
  return normalized;
}

export const contactFormSchema = yup.object({
  firstName: yup.string().trim().required('نام الزامی است'),
  lastName: yup.string().trim().required('نام خانوادگی الزامی است'),
  phone: yup
    .string()
    .required('شماره تماس الزامی است')
    .test('iran-mobile', 'شماره تماس معتبر نیست', (value) => {
      const phone = normalizeIranMobile(value ?? '');
      return /^09\d{9}$/.test(phone);
    }),
  email: yup
    .string()
    .trim()
    .test('email-optional', 'ایمیل معتبر نیست', (value) => {
      if (!value || !value.trim()) return true;
      return yup.string().email().isValidSync(value.trim());
    }),
  subject: yup.string().trim().required('موضوع پیام الزامی است'),
  message: yup.string().trim().required('متن پیام الزامی است'),
});

export type ContactFormValues = InferType<typeof contactFormSchema>;

export function useContactForm(defaultValues?: Partial<ContactFormValues>) {
  const { toast } = useToast();
  const form = useForm<ContactFormValues>({
    resolver: yupResolver(contactFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      subject: '',
      message: '',
      ...defaultValues,
    },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const notifyValidationError = () => {
    toast({
      title: 'خطا در اعتبارسنجی فرم',
      description: 'لطفا خطاهای فرم تماس را اصلاح کنید.',
      variant: 'destructive',
    });
  };

  const handleInvalidSubmit = (_errors: FieldErrors<ContactFormValues>) => {
    notifyValidationError();
  };

  return { ...form, handleInvalidSubmit };
}
