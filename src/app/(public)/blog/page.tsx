import { ROUTES } from '@/constants';
import {
  blogCatalogQueryToApiParams,
  parseBlogCatalogQuery,
} from '@/features/blog-catalog/lib/blog-catalog-query';
import { fetchPublicBlogPosts } from '@/lib/public-blog-fetch';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { BlogCatalogRoot } from './blog-catalog-root';

// dynamic removed in favor of await connection() inside the page
// export const dynamic = 'force-dynamic';

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'مقالات | بازار ضایعات',
    description: 'لیست مقالات تخصصی بازار ضایعات',
    alternates: { canonical: ROUTES.BLOG },
  };
}

export default async function BlogPage({ searchParams }: PageProps) {
  await connection();
  const raw = await searchParams;
  const query = parseBlogCatalogQuery(raw);
  const params = blogCatalogQueryToApiParams(query);
  const { posts, meta } = await fetchPublicBlogPosts(params);
  return <BlogCatalogRoot posts={posts} meta={meta} query={query} />;
}
