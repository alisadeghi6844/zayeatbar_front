import type { ListingPriceType, ListingType } from '@/types';

export function listingAdShellTitle(isEdit: boolean, type: ListingType): string {
  if (type === 'BUY') return isEdit ? 'ویرایش آگهی خرید' : 'ثبت آگهی خرید';
  return isEdit ? 'ویرایش آگهی فروش' : 'ثبت آگهی فروش';
}

/** placeholder فیلد عنوان برای آگهی خرید / فروش */
export function listingAdTitlePlaceholder(type: ListingType): string {
  if (type === 'BUY') {
    return 'مثال: خرید ۳۰ تن ضایعات مس درجه یک، تحویل در محل';
  }
  return 'مثال: فروش ۵۰ تن ضایعات آهن سنگین سوپر ویژه';
}

/** برچسب فیلد مقدار در مرحلهٔ جزئیات */
export function listingAdQuantityLabel(type: ListingType): string {
  if (type === 'BUY') return 'مقدار مورد نیاز';
  return 'مقدار';
}

export function listingAdQuantityPlaceholder(type: ListingType): string {
  if (type === 'BUY') return 'مثال: ۳۰';
  return 'مثال: ۵۰';
}

export function listingAdDescriptionPlaceholder(type: ListingType): string {
  if (type === 'BUY') {
    return 'مثال: نیاز به تحویل تا پایان هفته، امکان بازدید از انبار، ترجیح پرداخت نقدی...';
  }
  return 'مثال: تحویل درب انبار، امکان بارگیری با جک، نمونهٔ کیفیت در محل موجود است...';
}

/** راهنمای کوتاه زیر فیلد توضیحات */
export function listingAdDescriptionHint(type: ListingType): string {
  if (type === 'BUY') {
    return 'شرایط خرید، زمان تحویل موردنظر، بسته‌بندی، استاندارد مورد انتظار و هر جزئیاتی که به فروشنده کمک می‌کند را بنویسید.';
  }
  return 'شرایط فروش، زمان تحویل، نوع بسته‌بندی، کیفیت و هر جزئیاتی که برای خریدار مهم است را بنویسید.';
}

export type ListingAdPriceOptionRow = {
  id: ListingPriceType;
  title: string;
  description: string;
};

/** گزینه‌های نوع قیمت — متن توضیح برای فروش و خرید متفاوت است */
export function listingAdPriceOptions(type: ListingType): ReadonlyArray<ListingAdPriceOptionRow> {
  if (type === 'BUY') {
    return [
      {
        id: 'FIXED',
        title: 'قیمت مقطوع',
        description: 'بودجهٔ مشخصی برای خرید دارم و حاضرم به مبلغ تعیین‌شده پرداخت کنم.',
      },
      {
        id: 'NEGOTIABLE',
        title: 'توافقی',
        description: 'قیمت نهایی پس از تماس و توافق با فروشنده تعیین می‌شود.',
      },
      {
        id: 'BARTER',
        title: 'معاوضه',
        description: 'تمایل به معاوضه با کالا یا خدمات دیگر دارم.',
      },
    ];
  }
  return [
    {
      id: 'FIXED',
      title: 'قیمت مقطوع',
      description: 'مبلغ مشخصی برای فروش در نظر دارم.',
    },
    {
      id: 'NEGOTIABLE',
      title: 'توافقی',
      description: 'قیمت پس از تماس و توافق با خریدار تعیین می‌شود.',
    },
    {
      id: 'BARTER',
      title: 'معاوضه',
      description: 'تمایل به معاوضه با کالا یا خدمات دیگر دارم.',
    },
  ];
}
