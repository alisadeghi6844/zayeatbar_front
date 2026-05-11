import { cn } from '@/utils';
import { Images } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

export type BrowseListingKind = 'sale' | 'buy' | 'auction' | 'tender';

const kindBadgeClass: Record<BrowseListingKind, string> = {
  sale: 'bg-primary/90 text-white',
  buy: 'bg-emerald-600/90 text-white',
  auction: 'bg-amber-500/90 text-black',
  tender: 'bg-violet-700/90 text-white',
};

type BrowseListingCardProps = {
  href?: string;
  /** در صورت نبود، بلوک تصویر خالی (بدون URL ماک) */
  imageSrc?: string | null;
  imageAlt: string;
  badgeLabel: string;
  listingKind: BrowseListingKind;
  locationLine: string;
  timeLine?: string;
  title: string;
  /** خط میانی مثل وضعیت کالا (مثلاً «نو»، «در حد نو») */
  subtitle?: string;
  /** در صورت نبود یا خالی، ردیف نارنجی قیمت مخفی می‌شود. */
  priceLine?: string;
  /** واحد قیمت (مثلاً هر کیلو) — با تایپوگرافی کوچک‌تر کنار مبلغ */
  priceUnitSuffix?: string;
  /** برچسب کوچک در ردیف پایین مثل «فروشگاه» / «نردبان شده» */
  footerHighlight?: string;
  /** تعداد رسانه برای نشان کوچک روی تصویر (مثل دیوار) */
  mediaCount?: number;
  className?: string;
  footer?: ReactNode;
};

function ListingCardInner({
  imageSrc,
  imageAlt,
  badgeLabel,
  listingKind,
  locationLine,
  timeLine,
  title,
  subtitle,
  priceLine,
  priceUnitSuffix,
  footerHighlight,
  mediaCount,
  footer,
}: Omit<BrowseListingCardProps, 'href' | 'className'>) {
  const titleText = title.trim();
  const showPriceRow = Boolean((priceLine ?? '').trim() || priceUnitSuffix);

  return (
    <div className="flex min-h-[140px] min-w-0 flex-row items-stretch" dir="ltr">
      <div className="relative h-[140px] w-[126px] shrink-0 bg-muted sm:h-[148px] sm:w-[148px]">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            unoptimized
            className="h-full w-full object-cover object-center"
            sizes="(max-width: 640px) 36vw, 152px"
          />
        ) : (
          <span className="sr-only">{imageAlt}</span>
        )}
        <div
          className={cn(
            'absolute start-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold shadow-sm backdrop-blur-sm sm:text-[10px]',
            kindBadgeClass[listingKind]
          )}
        >
          {badgeLabel}
        </div>
        {mediaCount != null && mediaCount > 1 ? (
          <div className="absolute bottom-1.5 start-1.5 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm backdrop-blur-sm">
            <Images className="h-2.5 w-2.5 shrink-0" aria-hidden />
            <span>{mediaCount.toLocaleString('fa-IR')}</span>
          </div>
        ) : null}
      </div>

      <div
        className="flex min-h-0 min-w-0 flex-1 flex-col border-s border-border/40 px-3 py-2.5 text-start sm:px-3.5 sm:py-3"
        dir="rtl"
      >
        <h3
          className="min-w-0 shrink-0 whitespace-normal break-words text-balance line-clamp-4 text-[13px] font-bold leading-snug text-foreground sm:text-[14px] sm:leading-snug lg:text-[16px]"
          title={titleText.length > 0 ? titleText : undefined}
        >
          {titleText}
        </h3>
        <div className="flex min-h-0 flex-1 flex-col justify-end pt-1">
          <div className="flex flex-col justify-between gap-1">
            {subtitle ? (
              <p className="line-clamp-1 shrink-0 text-[11px] text-muted-foreground lg:text-[13px]">
                {subtitle}
              </p>
            ) : null}
            {showPriceRow ? (
              <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0">
                {(priceLine ?? '').trim() ? (
                  <span className="min-w-0 truncate text-[11px] font-extrabold text-orange-600 sm:text-[12px] dark:text-orange-400 lg:text-[14px]">
                    {priceLine}
                  </span>
                ) : null}
                {priceUnitSuffix ? (
                  <span className="shrink-0 text-[10px] font-semibold text-orange-600/85 sm:text-[10px] dark:text-orange-400/90 lg:text-[12px]">
                    {priceUnitSuffix}
                  </span>
                ) : null}
              </p>
            ) : null}
            <div className="shrink-0">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-muted-foreground lg:text-[12px]">
                {footerHighlight ? (
                  <span className="shrink-0 font-semibold text-foreground">{footerHighlight}</span>
                ) : null}
                {footerHighlight ? (
                  <span className="text-border" aria-hidden>
                    |
                  </span>
                ) : null}
                <span className="min-w-0 truncate text-[11px] lg:text-[13px]">{locationLine}</span>
                {timeLine ? (
                  <>
                    <span className="text-border" aria-hidden>
                      ·
                    </span>
                    <span className="shrink-0">{timeLine}</span>
                  </>
                ) : null}
              </div>
              {footer}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BrowseListingCard({ href, className, ...rest }: BrowseListingCardProps) {
  const cardClass = cn(
    'min-w-0 overflow-hidden rounded-xl border border-border/75 bg-card shadow-sm transition-shadow hover:shadow-md',
    href && 'cursor-pointer',
    className
  );

  if (href) {
    return (
      <article className={cardClass}>
        <Link
          href={href}
          className="block text-inherit no-underline ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ListingCardInner {...rest} />
        </Link>
      </article>
    );
  }

  return (
    <article className={cardClass}>
      <ListingCardInner {...rest} />
    </article>
  );
}

export function BrowseListingSkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex min-h-[140px] min-w-0 flex-row items-stretch overflow-hidden rounded-xl border border-border/80 bg-card p-0',
        className
      )}
      dir="ltr"
    >
      <div className="h-[140px] w-[126px] shrink-0 bg-muted/90 sm:h-[148px] sm:w-[148px]" />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 border-s border-border/40 px-3 py-2.5 sm:px-3.5">
        <div className="h-3.5 w-[92%] rounded-full bg-muted/90" />
        <div className="h-3 w-[55%] rounded-full bg-muted/90" />
        <div className="h-3.5 w-[38%] rounded-full bg-muted/90" />
        <div className="mt-1 h-2.5 w-[72%] rounded-full bg-muted/90" />
      </div>
    </div>
  );
}
