'use client';

import { QUERY_KEYS } from '@/constants';
import { BlogCatalogCard } from '@/features/blog-catalog/components/blog-catalog-card';
import {
  type BlogCatalogQuery,
  blogCatalogQueryStableKey,
  blogCatalogQueryToApiParams,
  mergeBlogCatalogQuery,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import { BrowseListingSkeletonCard, BrowseResultsGrid } from '@/features/browse-layout';
import {
  type PublicBlogPost,
  type PublicBlogPostsMeta,
  fetchPublicBlogPosts,
} from '@/lib/public-blog-fetch';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { type RefObject, useEffect, useMemo, useRef } from 'react';

type Props = {
  initialPosts: PublicBlogPost[];
  initialMeta: PublicBlogPostsMeta;
  query: BlogCatalogQuery;
  fetchQuery: BlogCatalogQuery;
  /** ریشهٔ اسکرول برای IntersectionObserver وقتی اسکرول داخل ظرف است (مثل موبایل کاتالوگ). */
  intersectionRootRef?: RefObject<HTMLDivElement>;
};

function flattenPages(pages: Array<{ posts: PublicBlogPost[] }> | undefined): PublicBlogPost[] {
  if (!pages?.length) return [];
  const seen = new Set<string>();
  const out: PublicBlogPost[] = [];
  for (const page of pages) {
    for (const item of page.posts) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}

export function BlogInfiniteScroll({
  initialPosts,
  initialMeta,
  query,
  fetchQuery,
  intersectionRootRef,
}: Props) {
  const stableFetchKey = useMemo(() => blogCatalogQueryStableKey(fetchQuery), [fetchQuery]);
  const syncWithSsr = useMemo(
    () => blogCatalogQueryStableKey(query) === blogCatalogQueryStableKey(fetchQuery),
    [query, fetchQuery]
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  const infinite = useInfiniteQuery({
    queryKey: [QUERY_KEYS.PUBLIC_LISTINGS_CATALOG, 'blog', stableFetchKey],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 1;
      const params = blogCatalogQueryToApiParams(mergeBlogCatalogQuery(fetchQuery, { page }));
      return fetchPublicBlogPosts(params);
    },
    getNextPageParam: (lastPage) => (lastPage.meta.hasNext ? lastPage.meta.page + 1 : undefined),
    ...(syncWithSsr
      ? {
          initialData: {
            pages: [{ posts: initialPosts, meta: initialMeta }],
            pageParams: [1],
          },
        }
      : {}),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const items = useMemo(() => flattenPages(infinite.data?.pages), [infinite.data?.pages]);
  const fetchNext = infinite.fetchNextPage;
  const hasNext = infinite.hasNextPage;
  const fetchingNext = infinite.isFetchingNextPage;

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const root = intersectionRootRef?.current ?? null;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        if (hit && hasNext && !fetchingNext) void fetchNext();
      },
      { root, rootMargin: '280px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNext, hasNext, fetchingNext, intersectionRootRef]);

  return (
    <>
      <BrowseResultsGrid>
        {items.length === 0 && !fetchingNext ? (
          <div className="col-span-full rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-12 text-center text-sm text-muted-foreground">
            مقاله‌ای با این فیلترها یافت نشد.
          </div>
        ) : (
          items.map((post) => <BlogCatalogCard key={post.id} post={post} />)
        )}
        {fetchingNext
          ? ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => <BrowseListingSkeletonCard key={k} />)
          : null}
      </BrowseResultsGrid>
      <div
        ref={sentinelRef}
        className="pointer-events-none mx-auto h-6 w-full max-w-[1248px] shrink-0"
        aria-hidden
      />
    </>
  );
}
