import { backendOrigin } from '@/lib/public-blog-fetch';

const EMPTY_CONTENT = '<p>محتوایی برای نمایش ثبت نشده است.</p>';

function toAbsoluteAssetUrl(path: string, origin: string): string {
  const trimmed = path.trim();
  if (
    !trimmed ||
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  const prefixed = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${origin}${prefixed}`;
}

function isExternalHref(href: string, origin: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const url = new URL(href);
    const base = new URL(origin);
    return url.origin !== base.origin;
  } catch {
    return false;
  }
}

/** مسیر تصاویر و فایل‌های نسبی داخل HTML را به آدرس کامل بک‌اند تبدیل می‌کند. */
function absolutizeMediaSrc(html: string, origin: string): string {
  return html.replace(/(<img\b[^>]*\bsrc=)(["'])([^"']+)\2/gi, (_full, prefix, quote, src) => {
    return `${prefix}${quote}${toAbsoluteAssetUrl(src, origin)}${quote}`;
  });
}

/** لینک‌های داخلی آپلود و لینک‌های خارجی را برای نمایش امن آماده می‌کند. */
function enhanceAnchors(html: string, origin: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (_full, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref=(["'])([^"']+)\1/i);
    if (!hrefMatch) return `<a ${attrs.trim()}>`;

    const quote = hrefMatch[1];
    let href = hrefMatch[2];
    let nextAttrs = attrs;

    if (!/^https?:\/\//i.test(href) && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
      const abs = toAbsoluteAssetUrl(href, origin);
      nextAttrs = nextAttrs.replace(/\bhref=(["'])[^"']+\1/i, `href=${quote}${abs}${quote}`);
      href = abs;
    }

    if (isExternalHref(href, origin)) {
      if (!/\btarget=/i.test(nextAttrs)) nextAttrs += ' target="_blank"';
      if (!/\brel=/i.test(nextAttrs)) nextAttrs += ' rel="noopener noreferrer"';
    }

    return `<a ${nextAttrs.trim()}>`;
  });
}

/** جدول‌های ویرایشگر را برای اسکرول افقی در موبایل می‌پیچد. */
function wrapTables(html: string): string {
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (tableHtml) => {
    if (/blog-table-scroll/i.test(tableHtml)) return tableHtml;
    return `<div class="blog-table-scroll">${tableHtml}</div>`;
  });
}

export function prepareBlogRichHtml(html: string | null | undefined): string {
  const trimmed = String(html ?? '').trim();
  if (!trimmed) return EMPTY_CONTENT;

  const origin = backendOrigin();
  let out = trimmed;
  out = absolutizeMediaSrc(out, origin);
  out = enhanceAnchors(out, origin);
  out = wrapTables(out);
  return out;
}
