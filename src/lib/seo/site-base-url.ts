/**
 * پایهٔ مطلق URLهای سایت — فقط از env (بدون host درخواست) تا sitemap/robots پایدار و قابل کش باشند.
 */
export function resolvePublicSiteBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'NEXT_PUBLIC_SITE_URL must be set in production for sitemap.xml and robots.txt absolute URLs.'
    );
  }

  return 'http://localhost:3000';
}

export function absoluteUrl(baseUrl: string, pathname: string): string {
  const base = baseUrl.replace(/\/$/, '');
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${path}`;
}
