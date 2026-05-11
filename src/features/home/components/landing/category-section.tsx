import { API_BASE_URL, ROUTES } from '@/constants';
import {
  catalogPathWithQuery,
  mergeCatalogQuery,
  parseCatalogQuery,
} from '@/features/browse-layout/lib/catalog-query';
import type { ClientCategory } from '@/types';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { CategoryMobileSlider } from './category-mobile-slider';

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

type CategoryNode = ClientCategory & {
  showOnHomePage?: boolean;
  children?: CategoryNode[];
};

function collectHomePageCategories(nodes: CategoryNode[]): ClientCategory[] {
  const result: ClientCategory[] = [];

  const visit = (node: CategoryNode) => {
    if (node.showOnHomePage === true) result.push(node);
    const children = Array.isArray(node.children) ? node.children : [];
    for (const child of children) visit(child);
  };

  for (const node of nodes) visit(node);
  return result;
}

async function getTopLevelCategories(): Promise<ClientCategory[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/client/categories?showOnHomePage=true`, {
      cache: 'no-store',
    });
    if (!response.ok) return [];

    const payload = (await response.json()) as
      | StandardResponse<ClientCategory[]>
      | ClientCategory[];
    if (process.env.NODE_ENV !== 'production') {
      console.log(
        '[home categories] GET /api/client/categories?showOnHomePage=true response:',
        payload
      );
    }
    const categories = Array.isArray(payload) ? payload : (payload.data ?? []);
    return categories;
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
  const categoryTree = (await getTopLevelCategories()) as CategoryNode[];
  const categories = collectHomePageCategories(categoryTree);
  const sliderItems = categories.map((category) => ({
    id: category.id,
    name: category.name,
    href: categoryCatalogHref(category),
    imageSrc: resolveCategoryImageSrc(category.imagePath),
  }));

  return (
    <section className="py-5 sm:py-10 bg-background">
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-6 text-right">
          <div>
            <h2 className="text-md sm:text-[22px] font-bold text-foreground mb-1.5">
              دسته‌بندی‌های اصلی
            </h2>
          </div>
        </div>

        <div className="mt-2 sm:mt-5 md:hidden">
          <CategoryMobileSlider items={sliderItems} />
        </div>

        <div className="mt-5 hidden grid-cols-5 gap-3 md:grid">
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
                <div className="relative h-[60px] sm:h-[96px] overflow-hidden bg-secondary">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                </div>
                <div className="p-2 sm:p-3">
                  <div className="flex min-w-0 items-center justify-between gap-2 text-right">
                    <span className="truncate text-[12px] sm:text-[13px] font-bold text-foreground">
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
