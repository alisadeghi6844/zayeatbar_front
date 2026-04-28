import api from '@/lib/axios';

/**
 * دانلود فایل از `GET /account/files/download?path=...` با همان احراز همان axios (Bearer).
 * برای نمایش در `<img>` به‌جای URL مستقیم استفاده شود.
 */
export async function downloadAccountFileBlob(storedPath: string): Promise<Blob> {
  const path = storedPath.startsWith('/') ? storedPath : `/${storedPath}`;
  const response = await api.get<Blob>('/account/files/download', {
    params: { path },
    responseType: 'blob',
  });
  return response.data;
}
