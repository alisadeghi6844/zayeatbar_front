'use client';

import { ROUTES } from '@/constants';
import { type PublicBlogPost, toAbsolutePublicPath } from '@/lib/public-blog-fetch';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';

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
      className="w-[276px] shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative h-[152px] bg-secondary">
        <Image
          src={imageSrc}
          alt={post.title}
          fill
          className="object-cover"
          sizes="276px"
          unoptimized
        />
      </div>
      <div className="flex flex-col gap-2 p-4">
        <div className="text-xs font-semibold text-primary">{categoryName}</div>
        <h3 className="line-clamp-2 min-h-[48px] text-sm font-extrabold leading-6 text-foreground">
          {post.title}
        </h3>
        <p className="line-clamp-2 min-h-[40px] text-[13px] leading-6 text-muted-foreground">
          {description}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5 shrink-0" />
            <span>{formatPublishedDate(post.publishedAt)}</span>
          </div>
          {authorName ? (
            <div className="flex items-center gap-2">
              <div className="relative h-6 w-6 overflow-hidden rounded-full bg-muted">
                {authorAvatarSrc ? (
                  <Image
                    src={authorAvatarSrc}
                    alt={authorName}
                    fill
                    className="object-cover"
                    sizes="24px"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-muted-foreground">
                    {authorName.slice(0, 1)}
                  </div>
                )}
              </div>
              <span className="max-w-[120px] truncate font-semibold text-foreground/80">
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
      className="w-[276px] shrink-0 overflow-hidden rounded-xl border border-dashed border-border bg-gradient-to-b from-primary/10 via-card to-card p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex h-full min-h-[200px] flex-col justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            مشاهده همه
          </div>
          <div className="text-[15px] font-extrabold leading-6 text-foreground">
            همه مقالات و تحلیل‌های بازار
          </div>
          <div className="text-[13px] leading-6 text-muted-foreground">
            آرشیو کامل مقالات را ببینید و جدیدترین‌ها را دنبال کنید.
          </div>
        </div>
        <div className="mt-4 inline-flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-sm font-bold text-foreground">
          <span>ورود به صفحه مقالات</span>
          <ArrowLeft className="h-4 w-4 text-primary" aria-hidden />
        </div>
      </div>
    </Link>
  );
}

export function BlogPostsSectionClient({ posts }: { posts: PublicBlogPost[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
    pointerId: number | null;
    captured: boolean;
  }>({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
    pointerId: null,
    captured: false,
  });

  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    // Drag avec clic gauche (desktop) + touch (mobile).
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragStateRef.current.isDown = true;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.startScrollLeft = el.scrollLeft;
    dragStateRef.current.moved = false;
    dragStateRef.current.captured = false;
  };

  const onPointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = scrollRef.current;
    const state = dragStateRef.current;
    if (!el || !state.isDown) return;
    if (state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const threshold = 8;
    if (!state.moved) {
      if (Math.abs(dx) < threshold) return;
      state.moved = true;
    }

    if (!state.captured) {
      state.captured = true;
      el.setPointerCapture(e.pointerId);
    }

    el.scrollLeft = state.startScrollLeft - dx;

    // Empêche la sélection de texte / drag d'éléments pendant le déplacement.
    if (state.moved) e.preventDefault();
  };

  const endDrag: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const el = scrollRef.current;
    const state = dragStateRef.current;
    if (!el || !state.isDown) return;
    if (state.pointerId !== e.pointerId) return;

    state.isDown = false;
    state.pointerId = null;
    state.captured = false;

    try {
      el.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onClickCapture: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (!dragStateRef.current.moved) return;
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current.moved = false;
  };

  const onContextMenu: React.MouseEventHandler<HTMLDivElement> = (e) => {
    // Empêche l'ouverture du menu contextuel pendant un drag.
    if (!dragStateRef.current.isDown && !dragStateRef.current.moved) return;
    e.preventDefault();
  };

  const onDragStart: React.DragEventHandler<HTMLDivElement> = (e) => {
    // Empêche le "ghost drag" des images/liens dans le slider.
    e.preventDefault();
  };

  const scroll = (dir: 'prev' | 'next') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'prev' ? 340 : -340, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => scroll('prev')}
        aria-label="اسلاید قبلی مقالات"
        className="absolute right-0 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scroll('next')}
        aria-label="اسلاید بعدی مقالات"
        className="absolute left-0 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto px-11 pb-2 scrollbar-none select-none cursor-grab active:cursor-grabbing"
        style={{ scrollbarWidth: 'none', touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onContextMenu={onContextMenu}
        onDragStart={onDragStart}
      >
        {posts.length > 0 ? (
          <>
            {posts.map((post) => (
              <BlogPostCard key={post.id} post={post} />
            ))}
            <ViewAllBlogPostsCard />
          </>
        ) : (
          <div className="w-full rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            در حال حاضر مقاله‌ای برای نمایش وجود ندارد.
          </div>
        )}
      </div>
    </div>
  );
}
