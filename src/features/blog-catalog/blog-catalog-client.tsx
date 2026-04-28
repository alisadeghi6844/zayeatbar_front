'use client';

import { BlogAppliedFilterChips } from '@/features/blog-catalog/blog-applied-filter-chips';
import { BlogInfiniteScroll } from '@/features/blog-catalog/blog-infinite-scroll';
import {
  type BlogCatalogQuery,
  type BlogCatalogSort,
  blogCatalogFilterHref,
  mergeBlogCatalogQuery,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import {
  BrowseContainer,
  BrowseListingBody,
  BrowsePageShell,
  BrowseResultsToolbar,
} from '@/features/browse-layout';
import type { PublicBlogPost, PublicBlogPostsMeta } from '@/lib/public-blog-fetch';
import { MinimalSortSelect } from '@/shared/components/common/minimal-sort-select';
import { useRouter } from 'next/navigation';
import { type ReactNode, useMemo } from 'react';

const BLOG_SORT_OPTIONS: Array<{ value: BlogCatalogSort; label: string }> = [
  { value: 'NEWEST', label: 'جدیدترین' },
  { value: 'OLDEST', label: 'قدیمی‌ترین' },
];

type Props = {
  posts: PublicBlogPost[];
  meta: PublicBlogPostsMeta;
  query: BlogCatalogQuery;
  filters: ReactNode;
};

export function BlogCatalogClient({ posts, meta, query, filters }: Props) {
  const router = useRouter();
  const fetchQuery = useMemo(() => mergeBlogCatalogQuery(query, {}), [query]);

  const sortSelectValue = useMemo(
    () => BLOG_SORT_OPTIONS.find((o) => o.value === query.sort) ?? BLOG_SORT_OPTIONS[0],
    [query.sort]
  );

  return (
    <BrowsePageShell className="flex h-full min-h-0 flex-1 flex-col overflow-hidden pt-3 sm:pt-4">
      <BrowseContainer className="flex max-h-[75vh] h-full min-h-0 max-w-[min(100%,1500px)] flex-1 flex-col px-1 sm:px-2 md:px-2.5">
        <BrowseListingBody
          className="min-h-0 flex-1 gap-3 lg:gap-4 "
          filters={filters}
          toolbar={
            <BrowseResultsToolbar className="max-w-full flex-wrap items-end justify-between gap-3">
              <div className="flex min-w-0 max-w-full flex-1 flex-nowrap items-center justify-end gap-x-2 gap-y-2 ps-1 sm:ps-2 md:ps-2.5">
                <div className="min-w-0 max-w-full min-h-0 flex-[1_1_0%] basis-0 overflow-hidden">
                  <BlogAppliedFilterChips query={query} />
                </div>
                <div className="inline-flex shrink-0 items-center">
                  <MinimalSortSelect<BlogCatalogSort>
                    ariaLabel="مرتب‌سازی مقالات"
                    options={BLOG_SORT_OPTIONS}
                    value={sortSelectValue}
                    onChange={(next) => {
                      router.push(blogCatalogFilterHref(query, { sort: next, page: 1 }));
                    }}
                  />
                </div>
              </div>
            </BrowseResultsToolbar>
          }
        >
          <BlogInfiniteScroll
            initialPosts={posts}
            initialMeta={meta}
            query={query}
            fetchQuery={fetchQuery}
          />
        </BrowseListingBody>
      </BrowseContainer>
    </BrowsePageShell>
  );
}
