import { Clock, Tag } from 'lucide-react';
import { ListingDetailBackButton } from './listing-detail-back-button';
import { ListingDetailShareButton } from './listing-detail-share-button';

type ListingDetailHeaderProps = {
  title: string;
  typeLabel: string;
  typeVariant: 'sale' | 'buy';
  relativeTime: string;
  statusLabel?: string;
  statusClassName?: string;
};

export function ListingDetailHeader({
  title,
  typeLabel,
  typeVariant,
  relativeTime,
  statusLabel,
  statusClassName,
}: ListingDetailHeaderProps) {
  return (
    <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <ListingDetailBackButton />
          <span
            className={
              typeVariant === 'sale'
                ? 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary/12 px-3 py-1.5 text-[13px] font-bold text-primary'
                : 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500/12 px-3 py-1.5 text-[13px] font-bold text-emerald-600 dark:text-emerald-400'
            }
          >
            <Tag className="size-4 shrink-0" aria-hidden />
            {typeLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-muted-foreground">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            {relativeTime}
          </span>
          {statusLabel ? (
            <span
              className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-bold ${statusClassName ?? 'bg-muted text-muted-foreground'}`}
            >
              {statusLabel}
            </span>
          ) : null}
        </div>
      </div>
      <ListingDetailShareButton title={title} />
    </div>
  );
}
