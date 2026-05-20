'use client';

import { ROUTES } from '@/constants';
import { useSaleAdEditMode } from '@/features/post-ad/hooks/use-sale-ad-edit-mode';
import {
  buildListingAttributesPayload,
  useSaleAdStore,
} from '@/features/post-ad/store/sale-ad-store';
import {
  listingAdPriceOptions,
  listingAdShellTitle,
} from '@/features/post-ad/utils/listing-ad-copy';
import { dashboardListingsPath } from '@/features/post-ad/utils/listing-ad-routes';
import { getListingAdFormBackNav } from '@/features/post-ad/utils/sale-ad-back-nav';
import {
  saleAdStepThreeSchema,
  useSaleAdStepForm,
} from '@/features/post-ad/validation/sale-ad-form-validation';
import {
  useCategoryAttributes,
  useCreateListing,
  useMyListingById,
  useToast,
  useUpdateListingWithFormData,
} from '@/hooks';
import { downloadAccountFileBlob } from '@/services/account-file-service';
import { ImageUploader, type ImageUploaderItem } from '@/shared/components/common/image-uploader';
import { PriceInput } from '@/shared/components/common/price-input';
import {
  SALE_AD_LISTING_IMAGES_MAX_COUNT,
  SALE_AD_LISTING_IMAGES_MAX_TOTAL_BYTES,
  SALE_AD_STEPS,
  saleAdPriceUnitSelectOptions,
} from '@/shared/constants/sale-ad';
import { AppSelect } from '@/shared/ui/select';
import { ListingQuantityUnit } from '@/types';
import { Button } from '@/ui/button';
import { cn, resolveListingMediaPath } from '@/utils';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useListingAdType } from './listing-ad-type-context';
import { PostAdFormShell } from './post-ad-form-shell';

function SectionTitle({ children, first = false }: { children: React.ReactNode; first?: boolean }) {
  return (
    <h3
      className={cn(
        'border-b border-border pb-3 text-lg font-bold text-foreground',
        first ? 'mb-4 mt-0 max-md:mb-5' : 'mb-5 mt-8 max-md:mt-8'
      )}
    >
      {children}
    </h3>
  );
}

type SaleAdImage =
  | (ImageUploaderItem & { kind: 'local'; file: File })
  | (ImageUploaderItem & { kind: 'remote'; mediaId: string; byteSize: number });

function totalListingImagesBytes(list: SaleAdImage[]): number {
  return list.reduce((sum, img) => {
    if (img.kind === 'local') return sum + img.file.size;
    return sum + img.byteSize;
  }, 0);
}

function revokeIfBlobUrl(url: string) {
  if (url.startsWith('blob:')) URL.revokeObjectURL(url);
}

type SaleAdFinalizeStepProps = {
  onPrevious: () => void;
};

export function SaleAdFinalizeStep({ onPrevious }: SaleAdFinalizeStepProps) {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingIdParam = searchParams.get('listingId');
  const isEdit = useSaleAdEditMode();
  const listingType = useListingAdType();

  const {
    title,
    categoryId,
    quantity,
    unit,
    province,
    city,
    priceType,
    priceAmount,
    priceUnit,
    description,
    attributes,
    isActive,
    setPriceType,
    setPriceAmount,
    setPriceUnit,
    maxCompletedStep,
    reset,
  } = useSaleAdStore();
  const [images, setImages] = useState<SaleAdImage[]>([]);
  /** شناسهٔ رسانه‌های سرور که در اولین بارگذاری بودند — برای حذف واقعی فقط هنگام ذخیره */
  const initialRemoteMediaIdsRef = useRef<Set<string>>(new Set());
  const [showSuccessState, setShowSuccessState] = useState(false);
  const hydratedListingMediaRef = useRef<string | null>(null);

  const createListing = useCreateListing();
  const updateListingWithFormData = useUpdateListingWithFormData();
  const { data: editListing } = useMyListingById(
    isEdit ? (listingIdParam ?? undefined) : undefined
  );
  const { data: categoryAttributes = [] } = useCategoryAttributes(categoryId);
  const form = useSaleAdStepForm(saleAdStepThreeSchema, {
    priceType,
    priceAmount,
    priceUnit,
  });
  const {
    formState: { errors },
    setValue,
    reset: resetForm,
    handleSubmit,
    handleInvalidSubmit,
  } = form;

  const priceUnitOptions = useMemo(() => saleAdPriceUnitSelectOptions(unit), [unit]);

  useEffect(() => {
    const allowed = new Set(priceUnitOptions.map((o) => o.value));
    if (allowed.has(priceUnit)) return;
    const fallback = unit === ListingQuantityUnit.NUMBER ? 'TOMAN_PER_NUMBER' : 'TOMAN_PER_TON';
    setPriceUnit(fallback);
    setValue('priceUnit', fallback, { shouldValidate: true });
  }, [unit, priceUnit, priceUnitOptions, setPriceUnit, setValue]);

  /** فقط state محلی؛ همگام‌سازی با سرور در ذخیرهٔ نهایی */
  const handleDeleteImage = useCallback((id: string) => {
    setImages((prev) => {
      const removed = prev.find((item) => item.id === id);
      if (removed) revokeIfBlobUrl(removed.src);
      const next = prev.filter((item) => item.id !== id);
      if (next.length > 0 && !next.some((item) => item.isMain)) {
        return next.map((item, index) => ({ ...item, isMain: index === 0 }));
      }
      return next;
    });
  }, []);

  const handleSetMainImage = useCallback((id: string) => {
    setImages((prev) => prev.map((item) => ({ ...item, isMain: item.id === id })));
  }, []);

  const handleImageFilesSelected = useCallback(
    (files: FileList) => {
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const selected = Array.from(files).filter((f) => allowedTypes.has(f.type));

      setImages((prev) => {
        const maxCount = SALE_AD_LISTING_IMAGES_MAX_COUNT;
        const maxBytes = SALE_AD_LISTING_IMAGES_MAX_TOTAL_BYTES;
        const remainingSlots = maxCount - prev.length;

        if (remainingSlots <= 0) {
          queueMicrotask(() =>
            toast({
              title: 'حداکثر تعداد تصویر',
              description: `حداکثر ${maxCount.toLocaleString('fa-IR')} تصویر برای هر آگهی مجاز است.`,
              variant: 'destructive',
            })
          );
          return prev;
        }

        if (selected.length === 0) return prev;

        const currentBytes = totalListingImagesBytes(prev);
        let running = currentBytes;
        const additions: SaleAdImage[] = [];
        const noMainYet = !prev.some((item) => item.isMain);

        for (const file of selected) {
          if (additions.length >= remainingSlots) break;
          if (running + file.size > maxBytes) {
            if (additions.length === 0) continue;
            queueMicrotask(() =>
              toast({
                title: 'محدودیت حجم',
                description:
                  'فقط بخشی از تصاویر اضافه شد؛ ادامهٔ انتخاب از سقف ۵ مگابایت تجاوز می‌کرد.',
              })
            );
            break;
          }
          running += file.size;
          additions.push({
            kind: 'local',
            id: `local-${crypto.randomUUID()}`,
            src: URL.createObjectURL(file),
            alt: file.name,
            isMain: noMainYet && additions.length === 0,
            file,
          });
        }

        if (additions.length === 0 && selected.length > 0) {
          queueMicrotask(() =>
            toast({
              title: 'حجم تصاویر',
              description:
                'با محدودیت ۵ مگابایت برای مجموع تصاویر، هیچ‌کدام از فایل‌های انتخاب‌شده اضافه نشد.',
              variant: 'destructive',
            })
          );
          return prev;
        }

        const skipped = selected.length - additions.length;
        if (skipped > 0 && additions.length > 0) {
          queueMicrotask(() =>
            toast({
              description: `${additions.length.toLocaleString('fa-IR')} تصویر اضافه شد؛ ${skipped.toLocaleString('fa-IR')} فایل به‌خاطر تعداد یا حجم مجاز اضافه نشد.`,
            })
          );
        }

        if (additions.length === 0) return prev;
        return [...prev, ...additions];
      });
    },
    [toast]
  );

  useEffect(() => {
    if (!listingIdParam) {
      hydratedListingMediaRef.current = null;
      initialRemoteMediaIdsRef.current = new Set();
      setImages((prev) => {
        for (const img of prev) revokeIfBlobUrl(img.src);
        return [];
      });
    }
  }, [listingIdParam]);

  useEffect(() => {
    if (!isEdit || !listingIdParam || !editListing) return;
    if (hydratedListingMediaRef.current === editListing.id) return;

    const mediaList = (editListing.media ?? [])
      .filter((m) => m.mediaType === 'IMAGE')
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    if (mediaList.length === 0) {
      hydratedListingMediaRef.current = editListing.id;
      initialRemoteMediaIdsRef.current = new Set();
      return;
    }

    let cancelled = false;

    (async () => {
      const next: Array<Extract<SaleAdImage, { kind: 'remote' }>> = [];
      try {
        for (const m of mediaList) {
          const path = resolveListingMediaPath(m);
          if (!path) continue;
          const blob = await downloadAccountFileBlob(path);
          if (cancelled) return;
          const url = URL.createObjectURL(blob);
          next.push({
            kind: 'remote',
            id: m.id,
            mediaId: m.id,
            byteSize: blob.size,
            src: url,
            alt: m.file?.originalName ?? 'تصویر آگهی',
            isMain: m.isPrimary,
          });
        }
        if (!cancelled) {
          hydratedListingMediaRef.current = editListing.id;
          initialRemoteMediaIdsRef.current = new Set(next.map((i) => i.mediaId));
          if (next.length > 0) {
            setImages((prev) => {
              const locals = prev.filter(
                (p): p is Extract<SaleAdImage, { kind: 'local' }> => p.kind === 'local'
              );
              return locals.length > 0 ? [...next, ...locals] : next;
            });
          }
        }
      } catch {
        for (const img of next) revokeIfBlobUrl(img.src);
        if (!cancelled) {
          toast({
            title: 'خطا در بارگذاری تصاویر',
            description: 'نمایش رسانه‌ها با خطا مواجه شد. دوباره تلاش کنید.',
            variant: 'destructive',
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isEdit, listingIdParam, editListing, toast]);

  const isSubmitting = createListing.isPending || updateListingWithFormData.isPending;
  useEffect(() => {
    resetForm({ priceType, priceAmount, priceUnit });
  }, [priceType, priceAmount, priceUnit, resetForm]);
  useEffect(() => {
    if (!showSuccessState) return;

    const timer = window.setTimeout(() => {
      setShowSuccessState(false);
      reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [showSuccessState, reset]);

  const handleFinalizeSubmit = handleSubmit(async (values) => {
    const descTrim = (description ?? '').trim();
    if (!title.trim() || !categoryId || !quantity || !province || !city || descTrim.length < 25) {
      toast({
        title: 'اطلاعات ناقص است',
        description:
          'عنوان، دسته‌بندی، مقدار، استان، شهر و توضیحات کامل (حداقل ۲۵ کاراکتر) الزامی هستند.',
        variant: 'destructive',
      });
      return;
    }

    if (images.length > SALE_AD_LISTING_IMAGES_MAX_COUNT) {
      toast({
        title: 'تعداد تصاویر',
        description: `حداکثر ${SALE_AD_LISTING_IMAGES_MAX_COUNT.toLocaleString('fa-IR')} تصویر مجاز است.`,
        variant: 'destructive',
      });
      return;
    }

    const totalImgBytes = totalListingImagesBytes(images);
    if (totalImgBytes > SALE_AD_LISTING_IMAGES_MAX_TOTAL_BYTES) {
      toast({
        title: 'حجم تصاویر',
        description: 'مجموع حجم تصاویر نباید از ۵ مگابایت بیشتر باشد.',
        variant: 'destructive',
      });
      return;
    }

    const sortedLocal = images
      .filter((img): img is Extract<SaleAdImage, { kind: 'local' }> => img.kind === 'local')
      .sort((a, b) => Number(Boolean(b.isMain)) - Number(Boolean(a.isMain)));
    const orderedImageFiles = sortedLocal.map((image) => image.file);

    const attrsPayload = buildListingAttributesPayload(
      categoryAttributes.map((item) => ({ id: item.id, type: item.type })),
      attributes
    );

    try {
      if (isEdit && listingIdParam) {
        const currentRemoteIds = new Set(
          images
            .filter((i): i is Extract<SaleAdImage, { kind: 'remote' }> => i.kind === 'remote')
            .map((i) => i.mediaId)
        );
        const removedMediaIds = [...initialRemoteMediaIdsRef.current].filter(
          (id) => !currentRemoteIds.has(id)
        );

        await updateListingWithFormData.mutateAsync({
          id: listingIdParam,
          payload: {
            title: title.trim(),
            type: listingType,
            categoryId,
            quantity: Number(quantity),
            unit,
            province,
            city,
            description: description ?? '',
            priceType: values.priceType,
            priceAmount: values.priceType === 'FIXED' ? Number(values.priceAmount || 0) : null,
            priceUnit: values.priceType === 'FIXED' ? (values.priceUnit ?? null) : null,
            currency: 'IRR',
            isActive,
            attributes: attrsPayload,
            images: orderedImageFiles.length > 0 ? orderedImageFiles : undefined,
            removedMediaIds: removedMediaIds.length > 0 ? removedMediaIds : undefined,
          },
        });
        reset();
        toast({
          title: 'ذخیره شد',
          description: 'تغییرات آگهی با موفقیت ذخیره شد.',
        });
        router.push(dashboardListingsPath(listingType));
        return;
      }
      await createListing.mutateAsync({
        title: title.trim(),
        type: listingType,
        categoryId,
        quantity: Number(quantity),
        unit,
        province,
        city,
        description: description ?? '',
        priceType: values.priceType,
        priceAmount: values.priceType === 'FIXED' ? Number(values.priceAmount || 0) : null,
        priceUnit: values.priceType === 'FIXED' ? (values.priceUnit ?? null) : null,
        currency: 'IRR',
        attributes: attrsPayload,
        images: orderedImageFiles,
        isActive,
      });
      setShowSuccessState(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      toast({
        title: isEdit ? 'خطا در ذخیرهٔ آگهی' : 'خطا در ثبت آگهی',
        description: 'لطفا دوباره تلاش کنید.',
        variant: 'destructive',
      });
    }
  }, handleInvalidSubmit);

  const shellTitle = listingAdShellTitle(isEdit, listingType);
  const saleFormBackNav = getListingAdFormBackNav(listingType);

  if (showSuccessState) {
    return (
      <PostAdFormShell
        title={shellTitle}
        backNav={saleFormBackNav}
        steps={SALE_AD_STEPS}
        currentStep={3}
        completedSteps={maxCompletedStep >= 3 ? [1, 2, 3] : [1, 2]}
      >
        <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center sm:p-8">
          <h3 className="text-xl font-bold text-green-700">ثبت آگهی با موفقیت انجام شد</h3>
          <p className="mt-2 text-sm text-green-800">
            آگهی شما با موفقیت ثبت شد. تا چند ثانیه دیگر به فرم مرحله اول منتقل می‌شوید.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="xl" className="h-11 px-6 text-base">
              <Link href={ROUTES.HOME}>بازگشت به خانه</Link>
            </Button>
            <Button
              asChild
              type="button"
              variant="outline"
              size="xl"
              className="h-11 border-border px-6 text-base text-foreground"
            >
              <Link href={dashboardListingsPath(listingType)}>مشاهده آگهی‌های من</Link>
            </Button>
          </div>
        </div>
      </PostAdFormShell>
    );
  }

  return (
    <PostAdFormShell
      title={shellTitle}
      backNav={saleFormBackNav}
      steps={SALE_AD_STEPS}
      currentStep={3}
      completedSteps={maxCompletedStep >= 3 ? [1, 2, 3] : [1, 2]}
    >
      <SectionTitle first>تعیین قیمت</SectionTitle>
      <div className="grid grid-cols-1 gap-4 max-md:gap-6 lg:grid-cols-3">
        {listingAdPriceOptions(listingType).map((option) => {
          const active = option.id === priceType;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setPriceType(option.id);
                setValue('priceType', option.id, { shouldValidate: true });
              }}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-md border p-4 text-right',
                active ? 'border-primary bg-primary/[0.04]' : 'border-border bg-background'
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                  active ? 'border-primary' : 'border-border'
                )}
              >
                {active ? <span className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
              </span>
              <span>
                <span className="block text-[15px] font-semibold text-foreground">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {priceType === 'FIXED' ? (
        <div className="mt-5 grid grid-cols-1 gap-4 max-md:mt-6 max-md:gap-6 md:grid-cols-2">
          <div className="space-y-3 max-md:space-y-4">
            <label htmlFor="total-price" className="text-[15px] font-semibold text-foreground">
              قیمت <span className="mr-1 text-destructive">*</span>
            </label>
            <PriceInput
              id="total-price"
              value={priceAmount}
              onChange={(value) => {
                setPriceAmount(value);
                setValue('priceAmount', value, { shouldValidate: true });
              }}
              className="h-12 cursor-pointer rounded-md border-border font-mono text-base"
              placeholder="مثال: 1,250,000"
              errorMessage={errors.priceAmount ? String(errors.priceAmount.message) : undefined}
              required
            />
          </div>
          <div className="space-y-3 max-md:space-y-4">
            <label htmlFor="price-unit" className="text-[15px] font-semibold text-foreground">
              واحد <span className="mr-1 text-destructive">*</span>
            </label>
            <AppSelect
              inputId="price-unit"
              controlPointer
              options={priceUnitOptions}
              value={priceUnitOptions.find((option) => option.value === priceUnit) ?? null}
              onChange={(selectedOption) => {
                const nextUnit =
                  selectedOption?.value ??
                  (unit === ListingQuantityUnit.NUMBER ? 'TOMAN_PER_NUMBER' : 'TOMAN_PER_TON');
                setPriceUnit(nextUnit);
                setValue('priceUnit', nextUnit, { shouldValidate: true });
              }}
              isSearchable={false}
              invalid={Boolean(errors.priceUnit)}
              errorMessage={errors.priceUnit ? String(errors.priceUnit.message) : undefined}
            />
          </div>
        </div>
      ) : null}

      <SectionTitle>رسانه</SectionTitle>
      <ImageUploader
        items={images.map((img) => ({
          id: img.id,
          src: img.src,
          alt: img.alt,
          isMain: img.isMain,
        }))}
        maxImages={SALE_AD_LISTING_IMAGES_MAX_COUNT}
        extraHint="مجموع حجم همهٔ تصاویر حداکثر ۵ مگابایت است."
        onFilesSelected={handleImageFilesSelected}
        onDelete={handleDeleteImage}
        onSetMain={handleSetMainImage}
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
          rightIcon={<CheckCircle2 className="h-5 w-5" />}
          loading={isSubmitting}
          onClick={handleFinalizeSubmit}
        >
          {isEdit ? 'ذخیرهٔ تغییرات' : 'ثبت نهایی آگهی'}
        </Button>
      </div>
    </PostAdFormShell>
  );
}
