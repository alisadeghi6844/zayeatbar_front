'use client';

import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { cn } from '@/utils';
import { Trash2, UploadCloud } from 'lucide-react';
import type { ChangeEvent, DragEvent } from 'react';
import { useCallback, useId } from 'react';

export type ImageUploaderItem = {
  id: string;
  src: string;
  alt: string;
  isMain?: boolean;
};

type ImageUploaderProps = {
  items: ImageUploaderItem[];
  maxImages?: number;
  /** متن تکمیلی زیر راهنمای تعداد (مثلاً محدودیت مجموع حجم) */
  extraHint?: string;
  onFilesSelected?: (files: FileList) => void;
  /** فقط به‌روزرسانی لیست محلی؛ بدون درخواست شبکه */
  onDelete?: (id: string) => void;
  /** فقط پرچم اصلی در state؛ بدون درخواست شبکه */
  onSetMain?: (id: string) => void;
  className?: string;
};

export function ImageUploader({
  items,
  maxImages = 10,
  extraHint,
  onFilesSelected,
  onDelete,
  onSetMain,
  className,
}: ImageUploaderProps) {
  const inputId = useId();
  const atMaxCount = items.length >= maxImages;

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (files?.length) onFilesSelected?.(files);
    },
    [onFilesSelected]
  );

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = '';
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className={cn('w-full min-w-0 max-w-full space-y-4', className)}>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={atMaxCount}
        className="sr-only"
        onChange={onInputChange}
        aria-label="انتخاب تصاویر"
      />
      <label
        htmlFor={inputId}
        onDragOver={(e) => e.preventDefault()}
        onDrop={atMaxCount ? (e) => e.preventDefault() : onDrop}
        className={cn(
          'flex w-full min-w-0 max-w-full flex-col items-center justify-center rounded-md border-2 border-dashed border-border bg-secondary/30 px-4 py-8 text-center sm:px-6 sm:py-10',
          atMaxCount ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
        )}
      >
        <UploadCloud className="mb-4 h-12 w-12 text-muted-foreground" aria-hidden />
        <span className="text-base font-semibold text-foreground">
          کلیک کنید یا تصاویر را اینجا رها کنید
        </span>
        <span className="mt-2 text-[13px] text-muted-foreground">
          حداکثر {maxImages.toLocaleString('fa-IR')} تصویر (JPG, PNG, WebP)
        </span>
        {extraHint ? (
          <span className="mt-1 block text-[12px] text-muted-foreground">{extraHint}</span>
        ) : null}
      </label>

      {items.length > 0 ? (
        <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3 sm:gap-4">
          {items.map((media) => (
            <div
              key={media.id}
              className="relative min-w-0 aspect-square w-full max-w-[220px] justify-self-start overflow-hidden rounded-md border border-border bg-secondary"
            >
              <img src={media.src} alt={media.alt} className="h-full w-full object-cover" />

              {media.isMain ? (
                <Badge className="absolute right-2 top-2 bg-primary text-primary-foreground">
                  تصویر اصلی
                </Badge>
              ) : null}

              {onDelete ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute left-2 top-2 h-7 w-7 rounded-sm border border-border bg-background text-destructive shadow-sm hover:bg-background hover:text-destructive"
                  aria-label="حذف تصویر"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void onDelete(media.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null}

              {!media.isMain && onSetMain ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="absolute bottom-2 left-2 right-2 h-auto min-h-8 truncate rounded-sm border border-orange-300 bg-orange-100 px-2 py-1.5 text-xs font-semibold text-orange-700 shadow-sm hover:bg-orange-200"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void onSetMain(media.id);
                  }}
                >
                  انتخاب اصلی
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
