import { API_BASE_URL, ROUTES } from '@/constants';
import {
  catalogPathWithQuery,
  mergeCatalogQuery,
  parseCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import type { ClientCategory } from '@/types';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const BACKEND_BASE_URL = (() => {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return API_BASE_URL.replace(/\/api\/?$/, '');
  }
})();

type StandardResponse<T> = {
  success: boolean;
  data: T;
  timestamp?: string;
};

async function getTopLevelCategories(): Promise<ClientCategory[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/client/categories`, {
      next: { revalidate: 1800 },
    });
    if (!response.ok) return [];

    const payload = (await response.json()) as
      | StandardResponse<ClientCategory[]>
      | ClientCategory[];
    const categories = Array.isArray(payload) ? payload : (payload.data ?? []);
    return categories.slice(0, 8);
  } catch {
    return [];
  }
}

function resolveCategoryImageSrc(imagePath: string | null): string | null {
  if (!imagePath) return null;
  const normalized = imagePath.trim();
  if (!normalized) return null;
  if (/^https?:\/\//i.test(normalized)) return normalized;
  return `${BACKEND_BASE_URL}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
}

function categoryCatalogHref(category: ClientCategory): string {
  const base = parseCatalogQuery({});
  return catalogPathWithQuery(
    ROUTES.LISTINGS,
    mergeCatalogQuery(base, {
      categoryId: category.id,
      categoryName: category.name.trim() || undefined,
      page: 1,
    })
  );
}

export async function CategorySection() {
  const categories = await getTopLevelCategories();

  return (
    <section className="py-10 bg-background">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="flex items-end justify-between gap-6 text-right">
          <div>
            <h2 className="text-[22px] font-bold text-foreground mb-1.5">دسته‌بندی‌های اصلی</h2>
          </div>
          <Link
            href={ROUTES.LISTINGS}
            prefetch={false}
            className="text-sm font-semibold text-primary whitespace-nowrap"
          >
            همه دسته‌بندی‌ها
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
          {categories.map((category) => {
            const imageSrc = resolveCategoryImageSrc(category.imagePath);

            return (
              <Link
                key={category.id}
                href={categoryCatalogHref(category)}
                prefetch={false}
                aria-label={`مشاهدهٔ آگهی‌ها در دستهٔ ${category.name}`}
                className="block cursor-pointer overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <div className="relative h-[96px] overflow-hidden bg-secondary">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                </div>
                <div className="p-3">
                  <div className="flex min-w-0 items-center justify-between gap-2 text-right">
                    <span className="truncate text-[13px] font-bold text-foreground">
                      {category.name}
                    </span>
                    <ArrowLeft className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        {!categories.length ? (
          <p className="text-sm text-muted-foreground mt-3 text-right">
            در حال حاضر دسته‌بندی فعالی برای نمایش وجود ندارد.
          </p>
        ) : null}
      </div>
    </section>
  );
}
