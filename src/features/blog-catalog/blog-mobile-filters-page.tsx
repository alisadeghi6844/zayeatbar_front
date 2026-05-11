'use client';

import { toClientBlogCategoryTree } from '@/features/blog-catalog/blog-catalog-filters';
import {
  type BlogCatalogQuery,
  blogCatalogFilterHref,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
  BrowseFilterSection,
} from '@/features/browse-layout';
import { fetchPublicBlogCategories } from '@/lib/public-blog-fetch';
import type { PublicBlogCategory } from '@/lib/public-blog-fetch';
import { mobileScreenHeaderBarClassName } from '@/shared/components/layout/mobile-screen-header';
import { cn } from '@/utils';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

export function BlogMobileFiltersPage({
  query,
  open,
  onClose,
}: {
  query: BlogCatalogQuery;
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<PublicBlogCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  useEffect(() => {
    if (!open) return;
    setIsLoadingCategories(true);
    let alive = true;
    const params = new URLSearchParams({
      page: '1',
      limit: '50',
      sortBy: 'name',
      sortOrder: 'asc',
    });
    void fetchPublicBlogCategories(params).then((res) => {
      if (!alive) return;
      setCategories(res.categories);
      setIsLoadingCategories(false);
    });
    return () => {
      alive = false;
    };
  }, [open]);

  const href = (patch: Partial<BlogCatalogQuery>) => blogCatalogFilterHref(query, patch);
  const categoryTree = useMemo(() => toClientBlogCategoryTree(categories), [categories]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-background lg:hidden">
      <div
        className={cn(
          'fixed inset-x-0 top-0 z-[61] flex justify-between bg-background/95 backdrop-blur',
          mobileScreenHeaderBarClassName
        )}
      >
        <h2 className="text-base font-extrabold text-foreground">فیلترها</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن فیلترها"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="h-full overflow-y-auto px-3 pb-10 pt-[calc(3.5rem+1rem)] sm:px-4 max-md:px-2.5">
        <BrowseFilterSection title="دسته‌بندی مقاله">
          {isLoadingCategories ? (
            <BrowseFilterCategoryTreeSkeleton rows={9} compact />
          ) : (
            <BrowseFilterCategoryTree
              compact
              categories={categoryTree}
              selectedCategoryId={query.categoryId}
              onSelectCategory={(cat) => {
                router.push(href({ categoryId: cat.id, categoryName: cat.name, page: 1 }));
                onClose();
              }}
              onClearCategory={() => {
                router.push(href({ categoryId: undefined, categoryName: undefined, page: 1 }));
                onClose();
              }}
            />
          )}
        </BrowseFilterSection>
      </div>
    </div>
  );
}
