import { ROUTES } from '@/constants';
import { fetchPublicBlogPosts } from '@/lib/public-blog-fetch';
import Link from 'next/link';
import { BlogPostsSectionClient } from './blog-posts-section-client';

const HOME_BLOG_POSTS_LIMIT = 10;

export async function BlogPostsSection() {
  const query = new URLSearchParams();
  query.set('page', '1');
  query.set('limit', String(HOME_BLOG_POSTS_LIMIT));
  query.set('sortBy', 'publishedAt');
  query.set('sortOrder', 'desc');

  const { posts } = await fetchPublicBlogPosts(query, { cache: 'no-store' });

  return (
    <section className="bg-card py-6 sm:py-12">
      <div className="mx-auto w-full max-w-[1280px] px-6">
        <div className="sm:mb-6 mb-3 flex items-end justify-between gap-4 border-b border-border pb-3.5">
          <h2 className="text-md sm:text-[22px] font-bold text-foreground">مقالات و تحلیل بازار</h2>
          <Link href={ROUTES.BLOG} className="text-sm font-medium text-primary">
            مشاهده همه مقالات
          </Link>
        </div>
        <BlogPostsSectionClient posts={posts} />
      </div>
    </section>
  );
}
