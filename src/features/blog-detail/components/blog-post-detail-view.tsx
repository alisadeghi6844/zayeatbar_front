'use client';

import { ROUTES } from '@/constants';
import { useToast } from '@/hooks';
import { type PublicBlogPost, toAbsolutePublicPath } from '@/lib/public-blog-fetch';
import { Button } from '@/ui/button';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  Clock3,
  Copy,
  Megaphone,
  Share2,
  User,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

function formatPublishedDate(iso: string | null | undefined): string {
  if (!iso) return 'تاریخ انتشار نامشخص';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'تاریخ انتشار نامشخص';
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(date);
}

function readingTimeLabel(html: string | null | undefined): string {
  const plain = String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = plain ? plain.split(' ').length : 0;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes.toLocaleString('fa-IR')} دقیقه مطالعه`;
}

function authorName(post: PublicBlogPost): string {
  return [
    post.author?.firstName ?? post.authorAdmin?.firstName,
    post.author?.lastName ?? post.authorAdmin?.lastName,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
}

function authorAvatarPath(post: PublicBlogPost): string | null {
  return (
    toAbsolutePublicPath(post.author?.avatarPath) ??
    toAbsolutePublicPath(post.authorAdmin?.avatarFile?.publicPath)
  );
}

type Props = {
  post: PublicBlogPost;
  relatedPosts: PublicBlogPost[];
};

export function BlogPostDetailView({ post, relatedPosts }: Props) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const featuredImage =
    toAbsolutePublicPath(post.coverImageFile?.publicPath) ?? '/images/images.jpg';
  const avatar = authorAvatarPath(post);
  const writer = authorName(post);
  const postTags = Array.isArray(post.seoTags) ? post.seoTags.filter(Boolean) : [];
  const contentHtml = post.content?.trim() || '<p>محتوایی برای نمایش ثبت نشده است.</p>';
  const readTime = useMemo(() => readingTimeLabel(contentHtml), [contentHtml]);

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast({ title: 'لینک مقاله کپی شد' });
    } catch {
      toast({ title: 'کپی لینک ممکن نشد', variant: 'destructive' });
    }
  };

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 5000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          toast({ title: 'اشتراک‌گذاری انجام نشد', variant: 'destructive' });
        }
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: 'لینک مقاله کپی شد' });
    } catch {
      toast({ title: 'کپی لینک ممکن نشد', variant: 'destructive' });
    }
  };

  return (
    <div dir="rtl" className="bg-background px-4 py-8 text-foreground sm:px-6 lg:py-10">
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article>
            <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Link href={ROUTES.HOME} className="transition-colors hover:text-primary">
                خانه
              </Link>
              <ChevronLeft className="h-3.5 w-3.5" />
              <Link href={ROUTES.BLOG} className="transition-colors hover:text-primary">
                مقالات
              </Link>
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">{post.title}</span>
            </nav>

            <header className="mb-8">
              <span className="mb-4 inline-flex rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
                {post.category?.name?.trim() || 'وبلاگ'}
              </span>
              <h1 className="mb-4 text-balance text-2xl font-extrabold leading-10 sm:text-3xl lg:text-[34px]">
                {post.title}
              </h1>
              {post.subtitle?.trim() ? (
                <p className="mb-6 text-sm leading-8 text-muted-foreground sm:text-base">
                  {post.subtitle.trim()}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-5 border-t border-border pt-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="relative h-8 w-8 overflow-hidden rounded-full bg-secondary">
                    {avatar ? (
                      <Image
                        src={avatar}
                        alt={writer}
                        fill
                        className="object-cover"
                        sizes="32px"
                        unoptimized
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-primary">
                        <User className="h-4 w-4" />
                      </span>
                    )}
                  </span>
                  <span>{writer || 'نویسنده نامشخص'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <span>{formatPublishedDate(post.publishedAt)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4" />
                  <span>{readTime}</span>
                </div>
              </div>
            </header>

            <figure className="mx-auto mb-10 w-full max-w-[800px] overflow-hidden rounded-lg border border-border bg-secondary">
              <Image
                src={featuredImage}
                alt={post.title}
                width={800}
                height={400}
                className="h-[280px] w-full object-cover sm:h-[320px] lg:h-[450px]"
                unoptimized
              />
            </figure>

            <div
              className="prose prose-neutral max-w-none leading-9 prose-headings:text-foreground prose-p:text-foreground/90 prose-li:text-foreground/90 prose-a:text-primary prose-blockquote:border-r-4 prose-blockquote:border-primary prose-blockquote:bg-card prose-blockquote:px-5 prose-blockquote:py-4 prose-blockquote:text-foreground dark:prose-invert [&_ul]:pr-5 [&_ol]:pr-5"
              // محتوا از CMS داخلی پروژه تامین می‌شود.
              // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted CMS HTML rendering
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ml-1 text-sm font-bold text-foreground">برچسب‌ها:</span>
                {postTags.length > 0 ? (
                  postTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground">برچسبی ثبت نشده است.</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={copied ? 'success' : 'outline'}
                  size="sm"
                  onClick={handleCopyLink}
                  leftIcon={<Copy className="h-4 w-4" />}
                >
                  {copied ? 'کپی شد' : 'کپی لینک'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                  leftIcon={<Share2 className="h-4 w-4" />}
                >
                  اشتراک‌گذاری
                </Button>
              </div>
            </footer>
          </article>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <section className="rounded-lg border border-border bg-card p-6 shadow-[0_8px_20px_rgba(15,23,36,0.03)]">
              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Megaphone className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="mb-1.5 text-lg font-extrabold">آماده خرید یا فروش هستید؟</h3>
                  <p className="text-sm leading-7 text-muted-foreground">
                    بدون واسطه، سریع و با اطمینان در بازار ضایعات معامله کنید.
                  </p>
                </div>
              </div>
              <Button asChild fullWidth>
                <Link href={ROUTES.POST_AD}>ثبت آگهی رایگان</Link>
              </Button>
            </section>

            <section className="rounded-lg border border-border bg-card p-6 shadow-[0_8px_20px_rgba(15,23,36,0.03)]">
              <h3 className="mb-5 flex items-center gap-2 text-base font-extrabold">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <BookOpen className="h-4 w-4" />
                </span>
                مطالب مرتبط
              </h3>

              <div className="blog-related-scroll max-h-[300px] space-y-4 overflow-y-auto pe-1">
                {relatedPosts.length > 0 ? (
                  relatedPosts.map((item) => {
                    const relatedImage =
                      toAbsolutePublicPath(item.coverImageFile?.publicPath) ?? '/images/images.jpg';
                    return (
                      <Link key={item.id} href={`${ROUTES.BLOG}/${item.id}`} className="flex gap-3">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-secondary">
                          <Image
                            src={relatedImage}
                            alt={item.title}
                            fill
                            className="object-cover"
                            sizes="80px"
                            unoptimized
                          />
                        </div>
                        <div className="flex min-w-0 flex-col justify-center gap-1.5">
                          <div className="line-clamp-2 text-sm font-bold leading-6">
                            {item.title}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock3 className="h-3.5 w-3.5" />
                            <span>{readingTimeLabel(item.content)}</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="text-sm text-muted-foreground">مطلب مرتبطی یافت نشد.</div>
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
