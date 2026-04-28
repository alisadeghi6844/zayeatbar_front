import { config } from '@/config';
import { ROUTES } from '@/constants';
import { BlogPostDetailView } from '@/features/blog-detail/components/blog-post-detail-view';
import {
  PUBLIC_BLOG_POST_DETAIL_REVALIDATE_SECONDS,
  fetchPublicBlogPostByIdCached,
  fetchPublicBlogRelatedPosts,
  toAbsolutePublicPath,
} from '@/lib/public-blog-fetch';
import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';

// revalidate removed in favor of cacheLife inside data fetching functions or 'use cache' scope
// export const revalidate = PUBLIC_BLOG_POST_DETAIL_REVALIDATE_SECONDS;

type PageProps = {
  params: Promise<{ id: string }>;
};

async function resolveSiteUrl(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'https';
  return host ? `${proto}://${host}` : '';
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await fetchPublicBlogPostByIdCached(id);
  if (!post) {
    return {
      title: `مقاله یافت نشد | ${config.app.name.fa}`,
      robots: { index: false, follow: true },
    };
  }

  const title = post.seoTitle?.trim() || post.title;
  const description =
    post.seoDescription?.trim() ||
    post.excerpt?.trim() ||
    'مشاهده جزئیات مقاله در مجله بازار ضایعات';
  const image = toAbsolutePublicPath(post.coverImageFile?.publicPath) ?? '/images/images.jpg';
  const siteUrl = await resolveSiteUrl();
  const canonicalPath = `${ROUTES.BLOG}/${post.id}`;
  const canonical = siteUrl ? `${siteUrl}${canonicalPath}` : undefined;

  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title,
      description,
      type: 'article',
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default async function BlogPostDetailPage({ params }: PageProps) {
  const { id } = await params;
  const post = await fetchPublicBlogPostByIdCached(id);
  if (!post) notFound();

  const relatedParams = new URLSearchParams({
    page: '1',
    limit: '8',
    excludeId: id,
  });
  const { posts } = await fetchPublicBlogRelatedPosts(id, relatedParams, {
    next: {
      revalidate: PUBLIC_BLOG_POST_DETAIL_REVALIDATE_SECONDS,
      tags: ['blog-related-posts', `blog-related-posts:${id}`],
    },
  });
  const relatedPosts = posts;

  return <BlogPostDetailView post={post} relatedPosts={relatedPosts} />;
}
