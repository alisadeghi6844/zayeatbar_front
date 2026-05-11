'use client';

import { ROUTES } from '@/constants';
import { type PublicBlogPost, toAbsolutePublicPath } from '@/lib/public-blog-fetch';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo } from 'react';

function formatPublishedDate(iso: string | null): string {
  if (!iso) return 'تاریخ انتشار نامشخص';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'تاریخ انتشار نامشخص';
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(date);
}

function BlogPostCard({ post }: { post: PublicBlogPost }) {
  const imageSrc = toAbsolutePublicPath(post.coverImageFile?.publicPath) ?? '/images/images.jpg';
  const description =
    post.excerpt?.trim() || post.subtitle?.trim() || 'برای مطالعه جزئیات این مقاله کلیک کنید.';
  const categoryName = post.category?.name?.trim() || 'وبلاگ';
  const href = `${ROUTES.BLOG}/${encodeURIComponent(post.id)}`;
  const authorName = [
    post.author?.firstName ?? post.authorAdmin?.firstName,
    post.author?.lastName ?? post.authorAdmin?.lastName,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
  const authorAvatarSrc =
    toAbsolutePublicPath(post.author?.avatarPath) ??
    toAbsolutePublicPath(post.authorAdmin?.avatarFile?.publicPath) ??
    null;

  return (
    <Link
      href={href}
      className="flex h-full w-full shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative h-[132px] bg-secondary md:h-[152px]">
        <Image
          src={imageSrc}
          alt={post.title}
          fill
          className="object-cover"
          sizes="276px"
          unoptimized
        />
      </div>
      <div className="flex flex-col gap-1.5 p-3 md:gap-2 md:p-4">
        <div className="text-[11px] font-semibold text-primary md:text-xs">{categoryName}</div>
        <h3 className="line-clamp-2 min-h-[40px] text-[13px] font-extrabold leading-5 text-foreground md:min-h-[48px] md:text-sm md:leading-6">
          {post.title}
        </h3>
        <p className="line-clamp-2 min-h-[34px] text-[12px] leading-5 text-muted-foreground md:min-h-[40px] md:text-[13px] md:leading-6">
          {description}
        </p>
        <div className="mt-1 flex items-center justify-between gap-1.5 text-[11px] text-muted-foreground md:gap-2 md:text-xs">
          <div className="flex items-center gap-1">
            <Clock3 className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5" />
            <span>{formatPublishedDate(post.publishedAt)}</span>
          </div>
          {authorName ? (
            <div className="flex items-center gap-1.5 md:gap-2">
              <div className="relative h-5 w-5 overflow-hidden rounded-full bg-muted md:h-6 md:w-6">
                {authorAvatarSrc ? (
                  <Image
                    src={authorAvatarSrc}
                    alt={authorName}
                    fill
                    className="object-cover"
                    sizes="(max-width: 767px) 20px, 24px"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-muted-foreground md:text-[11px]">
                    {authorName.slice(0, 1)}
                  </div>
                )}
              </div>
              <span className="max-w-[98px] truncate text-[11px] font-semibold text-foreground/80 md:max-w-[120px] md:text-[12px]">
                {authorName}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

function ViewAllBlogPostsCard() {
  return (
    <Link
      href={ROUTES.BLOG}
      className="flex h-full w-full shrink-0 flex-col overflow-hidden rounded-xl border border-dashed border-border bg-gradient-to-b from-primary/10 via-card to-card p-3 shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:p-4"
    >
      <div className="flex h-full flex-1 flex-col justify-between">
        <div className="space-y-1.5 md:space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary md:gap-2 md:px-3 md:text-xs">
            مشاهده همه
          </div>
          <div className="text-[13px] font-extrabold leading-5 text-foreground md:text-[15px] md:leading-6">
            همه مقالات و تحلیل‌های بازار
          </div>
          <div className="text-[12px] leading-5 text-muted-foreground md:text-[13px] md:leading-6">
            آرشیو کامل مقالات را ببینید و جدیدترین‌ها را دنبال کنید.
          </div>
        </div>
        <div className="mt-3 inline-flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5 text-[12px] font-bold text-foreground md:mt-4 md:px-3 md:py-2 md:text-sm">
          <span>ورود به صفحه مقالات</span>
          <ArrowLeft className="h-3.5 w-3.5 text-primary md:h-4 md:w-4" aria-hidden />
        </div>
      </div>
    </Link>
  );
}

export function BlogPostsSectionClient({ posts }: { posts: PublicBlogPost[] }) {
  const slideCount = posts.length > 0 ? posts.length + 1 : 1;
  const postsReinitKey = useMemo(() => posts.map((p) => p.id).join(','), [posts]);

  const emblaOptions = useMemo(() => {
    void postsReinitKey;
    return {
      axis: 'x' as const,
      direction: 'rtl' as const,
      loop: false,
      align: 'start' as const,
      containScroll: slideCount > 1 ? ('trimSnaps' as const) : undefined,
      dragFree: true,
      slidesToScroll: 1,
    };
  }, [slideCount, postsReinitKey]);

  const [emblaRef, emblaApi] = useEmblaCarousel(emblaOptions, []);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit(emblaOptions);
    emblaApi.scrollTo(0, true);
  }, [emblaApi, emblaOptions]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={scrollPrev}
        aria-label="اسلاید قبلی مقالات"
        className="absolute right-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm lg:flex"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={scrollNext}
        aria-label="اسلاید بعدی مقالات"
        className="absolute left-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm lg:flex"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="lg:px-11">
        <div
          ref={emblaRef}
          className="overflow-hidden pb-2 [-webkit-tap-highlight-color:transparent] touch-pan-y"
          dir="rtl"
        >
          <div className="flex gap-2 md:gap-0 lg:gap-4">
            {posts.length > 0 ? (
              <>
                {posts.map((post) => (
                  <div key={post.id} className="min-w-0 flex-[0_0_238px] md:flex-[0_0_276px]">
                    <BlogPostCard post={post} />
                  </div>
                ))}
                <div className="min-w-0 flex-[0_0_238px] md:flex-[0_0_276px]">
                  <ViewAllBlogPostsCard />
                </div>
              </>
            ) : (
              <div className="min-w-0 w-full flex-[0_0_100%] rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                در حال حاضر مقاله‌ای برای نمایش وجود ندارد.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
