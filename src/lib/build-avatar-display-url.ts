import { config } from '@/config';

/**
 * همان منطق `PublicHeader`: آدرس قطعی برای نمایش تصویر پروفایل (فایل نسبی نسبت به origins بدون پسوند `/api`).
 */
export function buildAvatarDisplayUrl(
  avatar?: string | null,
  avatarPath?: string | null
): string | null {
  const resolved = avatar?.trim() || avatarPath?.trim();
  if (!resolved) return null;
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) return resolved;
  const baseUrl = config.api.baseUrl.replace(/\/api\/?$/, '');
  return `${baseUrl}${resolved.startsWith('/') ? resolved : `/${resolved}`}`;
}
