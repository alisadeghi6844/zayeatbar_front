import { ROUTES } from '@/constants';
import {
  PUBLIC_BLOG_POSTS_REVALIDATE_SECONDS,
  fetchPublicBlogPosts,
} from '@/lib/public-blog-fetch';
import Link from 'next/link';
import { BlogPostsSectionClient } from './blog-posts-section-client';

const HOME_BLOG_POSTS_LIMIT = 10;

export async function BlogPostsSection() {
  const query = new URLSearchParams();
  query.set('page', '1');
  query.set('limit', String(HOME_BLOG_POSTS_LIMIT));
  query.set('sortBy', 'publishedAt');
  query.set('sortOrder', 'desc');

  const { posts } = await fetchPublicBlogPosts(query, {
    next: {
      revalidate: PUBLIC_BLOG_POSTS_REVALIDATE_SECONDS,
      tags: ['home-blog-posts'],
    },
  });

  return (
    <section className="bg-card py-12">
      <div className="mx-auto w-full max-w-[1280px] px-6">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-border pb-3.5">
          <h2 className="text-[22px] font-bold text-foreground">مقالات و تحلیل بازار</h2>
          <Link href={ROUTES.BLOG} className="text-sm font-medium text-primary">
            مشاهده همه مقالات
          </Link>
        </div>
        <BlogPostsSectionClient posts={posts} />
      </div>
    </section>
  );
}
