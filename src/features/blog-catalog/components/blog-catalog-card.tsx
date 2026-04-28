import { ROUTES } from '@/constants';
import { type PublicBlogPost, toAbsolutePublicPath } from '@/lib/public-blog-fetch';
import { Calendar, User } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

function formatPublishedDate(iso: string | null): string {
  if (!iso) return 'تاریخ نامشخص';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'تاریخ نامشخص';
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(date);
}

export function BlogCatalogCard({ post }: { post: PublicBlogPost }) {
  const href = `${ROUTES.BLOG}/${encodeURIComponent(post.id)}`;
  const image = toAbsolutePublicPath(post.coverImageFile?.publicPath) ?? '/images/images.jpg';
  const category = post.category?.name?.trim() || 'مقاله';
  const summary =
    post.excerpt?.trim() || post.subtitle?.trim() || 'برای مشاهده جزئیات مقاله کلیک کنید.';
  const authorName = [
    post.author?.firstName ?? post.authorAdmin?.firstName,
    post.author?.lastName ?? post.authorAdmin?.lastName,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
  const authorAvatar =
    toAbsolutePublicPath(post.author?.avatarPath) ??
    toAbsolutePublicPath(post.authorAdmin?.avatarFile?.publicPath);

  return (
    <article className="overflow-hidden rounded-xl border border-border/75 bg-card shadow-sm transition-shadow hover:shadow-md">
      <Link
        href={href}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative h-[170px] w-full bg-secondary">
          <Image
            src={image}
            alt={post.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 33vw"
            unoptimized
          />
        </div>
        <div className="space-y-2 p-3.5" dir="rtl">
          <div className="text-xs font-bold text-primary">{category}</div>
          <h3 className="line-clamp-2 min-h-[44px] text-[14px] font-extrabold leading-6 text-foreground">
            {post.title}
          </h3>
          <p className="line-clamp-2 min-h-[40px] text-[13px] leading-6 text-muted-foreground">
            {summary}
          </p>
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatPublishedDate(post.publishedAt)}
            </span>
            {authorName ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="relative h-5 w-5 overflow-hidden rounded-full bg-muted">
                  {authorAvatar ? (
                    <Image
                      src={authorAvatar}
                      alt={authorName}
                      fill
                      className="object-cover"
                      sizes="20px"
                      unoptimized
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-primary">
                      <User className="h-3 w-3" />
                    </span>
                  )}
                </span>
                <span className="max-w-[110px] truncate">{authorName}</span>
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
