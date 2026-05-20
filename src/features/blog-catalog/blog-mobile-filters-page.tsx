'use client';

import { toClientBlogCategoryTree } from '@/features/blog-catalog/blog-catalog-filters';
import {
  type BlogCatalogQuery,
  blogCatalogFilterHref,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
} from '@/features/browse-layout';
import { fetchPublicBlogCategories } from '@/lib/public-blog-fetch';
import type { PublicBlogCategory } from '@/lib/public-blog-fetch';
import {
  CatalogCategoryFilterModal,
  MobileCatalogFiltersFullPage,
} from '@/shared/components/layout';
import { ChevronDown } from 'lucide-react';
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
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  useEffect(() => {
    if (!open) setIsCategoryModalOpen(false);
  }, [open]);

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

  return (
    <MobileCatalogFiltersFullPage open={open} onClose={onClose}>
      <section className="border-b border-border/85 px-0 py-3 max-md:py-2">
        <button
          type="button"
          onClick={() => setIsCategoryModalOpen(true)}
          className="flex h-12 w-full items-center justify-between rounded-md px-1 py-0 text-start text-[13px] font-semibold text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:h-11 max-md:text-[12px]"
        >
          <span className="font-extrabold text-foreground max-md:text-[12px]">دسته‌بندی مقاله</span>
          <span className="mx-2 min-w-0 flex-1 truncate text-end text-muted-foreground max-md:text-[11px]">
            {query.categoryName?.trim() || 'انتخاب دسته‌بندی'}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
        </button>
      </section>

      <CatalogCategoryFilterModal open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        {isLoadingCategories ? (
          <BrowseFilterCategoryTreeSkeleton rows={9} compact fillHeight />
        ) : (
          <BrowseFilterCategoryTree
            compact
            fillHeight
            categories={categoryTree}
            selectedCategoryId={query.categoryId}
            onSelectCategory={(cat) => {
              router.push(href({ categoryId: cat.id, categoryName: cat.name, page: 1 }));
              setIsCategoryModalOpen(false);
              onClose();
            }}
            onClearCategory={() => {
              router.push(href({ categoryId: undefined, categoryName: undefined, page: 1 }));
              setIsCategoryModalOpen(false);
              onClose();
            }}
          />
        )}
      </CatalogCategoryFilterModal>
    </MobileCatalogFiltersFullPage>
  );
}
