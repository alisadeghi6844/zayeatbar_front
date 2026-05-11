'use client';

import {
  type BlogCatalogQuery,
  blogCatalogFilterHref,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
  BrowseFilterSection,
} from '@/features/browse-layout';
import { BrowseCatalogFiltersAside } from '@/features/browse-layout/browse-catalog-filters-shell';
import { ListingsCatalogSidebarFooter } from '@/features/browse-layout/listings-catalog-sidebar-footer';
import { type PublicBlogCategory, fetchPublicBlogCategories } from '@/lib/public-blog-fetch';
import type { ClientCategory } from '@/types';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

type Props = { query: BlogCatalogQuery };

export function toClientBlogCategoryTree(items: PublicBlogCategory[]): ClientCategory[] {
  const map = new Map<string, ClientCategory>();
  for (const item of items) {
    map.set(item.id, {
      id: item.id,
      name: item.name,
      imagePath: null,
      isActive: item.isActive,
      parentName: null,
      children: [],
    });
  }

  const roots: ClientCategory[] = [];
  for (const item of items) {
    const node = map.get(item.id);
    if (!node) continue;
    const parentId = item.parentId ?? null;
    if (parentId && map.has(parentId)) {
      const parent = map.get(parentId);
      if (!parent) continue;
      node.parentName = parent.name;
      parent.children.push(node);
      continue;
    }
    roots.push(node);
  }
  return roots;
}

export function BlogCatalogFilters({ query }: Props) {
  const router = useRouter();
  const [categories, setCategories] = useState<PublicBlogCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  useEffect(() => {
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
  }, []);

  const href = (patch: Partial<BlogCatalogQuery>) => blogCatalogFilterHref(query, patch);
  const categoryTree = useMemo(() => toClientBlogCategoryTree(categories), [categories]);

  return (
    <BrowseCatalogFiltersAside clearHref="/blog" sidebarFooter={<ListingsCatalogSidebarFooter />}>
      <BrowseFilterSection title="دسته‌بندی مقاله">
        {isLoadingCategories ? (
          <BrowseFilterCategoryTreeSkeleton rows={9} compact />
        ) : (
          <BrowseFilterCategoryTree
            compact
            categories={categoryTree}
            selectedCategoryId={query.categoryId}
            onSelectCategory={(cat) =>
              router.push(href({ categoryId: cat.id, categoryName: cat.name, page: 1 }))
            }
            onClearCategory={() =>
              router.push(href({ categoryId: undefined, categoryName: undefined, page: 1 }))
            }
          />
        )}
      </BrowseFilterSection>
    </BrowseCatalogFiltersAside>
  );
}
