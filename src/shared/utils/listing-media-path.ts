import type { ListingMedia } from '@/types';

/** مسیر ذخیرهٔ فایل برای API دانلود (مثل `/uploads/...`) */
export function resolveListingMediaPath(media: ListingMedia): string | null {
  const raw = media.imagePath ?? media.publicPath ?? media.file?.publicPath ?? media.file?.diskPath;
  if (!raw || String(raw).trim() === '') return null;
  const s = String(raw).trim();
  return s.startsWith('/') ? s : `/${s}`;
}
