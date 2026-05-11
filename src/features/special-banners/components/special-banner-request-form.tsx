'use client';

import { ROUTES } from '@/constants';
import { useToast } from '@/hooks';
import { ImageUploader, type ImageUploaderItem } from '@/shared/components/common/image-uploader';
import { useCreateSpecialBanner } from '@/shared/hooks/queries/use-special-banners';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { ArrowRight, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

const MAX_IMAGE_SIZE_BYTES = 1 * 1024 * 1024; // 1MB (طبق بک‌اند)

type FormErrors = Partial<Record<'title' | 'image', string>>;

export function SpecialBannerRequestForm() {
  const router = useRouter();
  const { toast } = useToast();

  const createMutation = useCreateSpecialBanner();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const uploaderItems: ImageUploaderItem[] = useMemo(() => {
    if (!imagePreviewUrl || !imageFile) return [];
    return [
      {
        id: 'banner-image',
        src: imagePreviewUrl,
        alt: imageFile.name || 'تصویر بنر',
        isMain: true,
      },
    ];
  }, [imagePreviewUrl, imageFile]);

  function validate(next?: { title?: string; imageFile?: File | null }): boolean {
    const t = (next?.title ?? title).trim();
    const f = next?.imageFile ?? imageFile;
    const e: FormErrors = {};

    if (!t) e.title = 'عنوان بنر الزامی است.';
    if (!f) {
      e.image = 'تصویر بنر الزامی است.';
    } else {
      if (!f.type?.startsWith('image/')) e.image = 'فایل انتخابی باید تصویر باشد.';
      if (f.size > MAX_IMAGE_SIZE_BYTES) e.image = 'حجم تصویر باید حداکثر ۱ مگابایت باشد.';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    if (!imageFile) return;

    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        image: imageFile,
      });
      toast({ title: 'ثبت شد', description: 'درخواست بنر ویژه با موفقیت ثبت شد.' });
      router.push(ROUTES.DASHBOARD_SPECIAL_BANNERS);
    } catch {
      toast({
        title: 'خطا',
        description: 'ثبت درخواست بنر ناموفق بود. لطفاً دوباره تلاش کنید.',
        variant: 'destructive',
      });
    }
  }

  function resetImage(nextFile: File | null) {
    if (imagePreviewUrl?.startsWith('blob:')) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl(null);
    setImageFile(nextFile);
    if (nextFile) setImagePreviewUrl(URL.createObjectURL(nextFile));
  }

  return (
    <main className="flex-1 bg-background py-4 sm:py-6" dir="rtl">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
        <Card className="mx-auto flex w-full max-w-[640px] min-h-[720px] flex-col border-border p-6 shadow-[0_10px_24px_rgba(15,23,36,0.04)] sm:p-8">
          <div className="mb-2 flex items-center justify-start">
            <Button
              type="button"
              variant="ghost"
              className="h-8 gap-2 px-2 text-sm font-bold text-muted-foreground hover:text-foreground"
              onClick={() => router.back()}
            >
              <ArrowRight className="size-4" aria-hidden />
              بازگشت
            </Button>
          </div>
          <header className="mb-4">
            <h1 className="text-[22px] font-extrabold text-foreground">ثبت درخواست بنر تبلیغاتی</h1>
          </header>

          <div className="mb-5 flex items-start gap-3 rounded-md border border-primary/20 bg-primary/[0.06] p-4">
            <div
              className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center text-primary"
              aria-hidden
            >
              <Info className="size-5" />
            </div>
            <p className="text-sm font-semibold leading-7 text-foreground">
              بنر شما پس از تایید کارشناسان، به مدت <span className="text-primary">۱۰ روز</span> در
              جایگاه ویژه صفحه اصلی (بخش VIP) نمایش داده می‌شود.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground" htmlFor="special-banner-title">
                عنوان بنر (نام شرکت یا برند)
              </label>
              <input
                id="special-banner-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                onBlur={() => validate()}
                className={`h-11 w-full rounded-md border bg-background px-4 text-sm shadow-sm outline-none transition focus-visible:border-primary ${
                  errors.title ? 'border-destructive bg-destructive/10' : 'border-border'
                }`}
                placeholder="مثال: شرکت فولاد آریا"
              />
              {errors.title ? <p className="text-sm text-destructive">{errors.title}</p> : null}
            </div>

            <div className="space-y-2">
              <label
                className="text-sm font-bold text-foreground"
                htmlFor="special-banner-description"
              >
                توضیحات کوتاه (زیرعنوان)
              </label>
              <textarea
                id="special-banner-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[110px] w-full resize-y rounded-md border border-border bg-background px-4 py-3 text-sm shadow-sm outline-none transition placeholder:text-muted-foreground/90 focus-visible:border-primary"
                placeholder="توضیحات کوتاه یا شعار تبلیغاتی برای نمایش روی بنر..."
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-foreground">تصویر بنر</p>
              <ImageUploader
                items={uploaderItems}
                maxImages={1}
                extraHint="حداکثر حجم تصویر: ۱ مگابایت"
                className={errors.image ? 'rounded-md border border-destructive/40 p-2' : undefined}
                onFilesSelected={(files) => {
                  const file = files.item(0);
                  setErrors((prev) => ({ ...prev, image: undefined }));
                  if (!file) {
                    resetImage(null);
                    void validate({ imageFile: null });
                    return;
                  }
                  if (!file.type?.startsWith('image/')) {
                    resetImage(null);
                    setErrors((prev) => ({ ...prev, image: 'فایل انتخابی باید تصویر باشد.' }));
                    return;
                  }
                  if (file.size > MAX_IMAGE_SIZE_BYTES) {
                    resetImage(null);
                    setErrors((prev) => ({
                      ...prev,
                      image: 'حجم تصویر باید حداکثر ۱ مگابایت باشد.',
                    }));
                    return;
                  }
                  resetImage(file);
                  void validate({ imageFile: file });
                }}
                onDelete={() => {
                  resetImage(null);
                  void validate({ imageFile: null });
                }}
              />

              {errors.image ? <p className="text-sm text-destructive">{errors.image}</p> : null}
            </div>
          </div>

          <footer className="mt-auto flex items-center justify-end gap-3 border-t border-border pt-5">
            <Button
              type="button"
              variant="outline"
              className="h-11 px-6"
              onClick={() => router.back()}
            >
              انصراف
            </Button>
            <Button
              type="button"
              className="h-11 px-6"
              onClick={() => void handleSubmit()}
              loading={createMutation.isPending}
              disabled={createMutation.isPending}
            >
              ثبت درخواست
            </Button>
          </footer>
        </Card>
      </div>
    </main>
  );
}
