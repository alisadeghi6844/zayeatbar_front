'use client';

import { BlogCatalogClient } from '@/features/blog-catalog/blog-catalog-client';
import { BlogCatalogFilters } from '@/features/blog-catalog/blog-catalog-filters';
import type { BlogCatalogQuery } from '@/features/blog-catalog/lib/blog-catalog-query';
import type { PublicBlogPost, PublicBlogPostsMeta } from '@/lib/public-blog-fetch';

type Props = {
  posts: PublicBlogPost[];
  meta: PublicBlogPostsMeta;
  query: BlogCatalogQuery;
};

export function BlogCatalogRoot({ posts, meta, query }: Props) {
  return (
    <BlogCatalogClient
      posts={posts}
      meta={meta}
      query={query}
      filters={<BlogCatalogFilters query={query} />}
    />
  );
}
