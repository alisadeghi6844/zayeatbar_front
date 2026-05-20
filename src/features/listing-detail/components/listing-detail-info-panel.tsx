import { BadgeCheck, Banknote, Boxes, Building2, Layers, MapPin, Tag } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ListingDetailSpecRow } from '../lib/listing-detail-mappers';

function InfoRow({
  icon,
  label,
  value,
  valueClassName,
}: { icon: ReactNode; label: string; value: ReactNode; valueClassName?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground max-sm:text-[11.5px]">
        {icon}
        {label}
      </div>
      <div
        className={`text-base font-bold leading-relaxed text-foreground max-sm:text-[15.5px] ${valueClassName ?? ''}`}
      >
        {value}
      </div>
    </div>
  );
}

export type ListingDetailPartyRole = 'seller' | 'buyer';

export type ListingDetailInfoPanelProps = {
  /** دسته — متن ساده یا breadcrumb */
  categoryLine: ReactNode;
  priceLine: string;
  priceHighlight?: boolean;
  quantityLine: string;
  visitLine: string;
  sellerLine: string;
  sellerVerifiedLine: string;
  sellerVerifiedPositive?: boolean;
  partyRole?: ListingDetailPartyRole;
  showPartyIdentityRow?: boolean;
  showPartyStatusRow?: boolean;
  /** ویژگی‌های دسته (اتریبیوت) — همان ساختار ردیف‌های اطلاعات */
  specRows?: ListingDetailSpecRow[];
};

export function ListingDetailInfoPanel({
  categoryLine,
  priceLine,
  priceHighlight,
  quantityLine,
  visitLine,
  sellerLine,
  sellerVerifiedLine,
  sellerVerifiedPositive,
  partyRole = 'seller',
  showPartyIdentityRow = true,
  showPartyStatusRow = true,
  specRows = [],
}: ListingDetailInfoPanelProps) {
  const partyLabel = partyRole === 'buyer' ? 'خریدار' : 'فروشنده';

  return (
    <div className="info-panel min-h-full rounded-md bg-secondary p-5">
      <div className="info-list grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-4">
        <InfoRow
          icon={<Layers className="size-3.5 shrink-0" aria-hidden />}
          label="دسته‌بندی"
          value={categoryLine}
        />
        <InfoRow
          icon={<Banknote className="size-3.5 shrink-0" aria-hidden />}
          label="قیمت"
          value={priceLine}
          valueClassName={priceHighlight ? 'text-primary' : undefined}
        />
        <InfoRow
          icon={<Boxes className="size-3.5 shrink-0" aria-hidden />}
          label="موجودی / مقدار"
          value={quantityLine}
        />
        <InfoRow
          icon={<MapPin className="size-3.5 shrink-0" aria-hidden />}
          label="محل بازدید"
          value={visitLine}
        />
        {showPartyIdentityRow ? (
          <InfoRow
            icon={<Building2 className="size-3.5 shrink-0" aria-hidden />}
            label={partyLabel}
            value={sellerLine}
          />
        ) : null}
        {showPartyStatusRow ? (
          <InfoRow
            icon={<BadgeCheck className="size-3.5 shrink-0" aria-hidden />}
            label={`وضعیت ${partyLabel}`}
            value={sellerVerifiedLine}
            valueClassName={
              sellerVerifiedPositive ? 'text-emerald-600 dark:text-emerald-400' : undefined
            }
          />
        ) : null}
        {specRows.map((row) => (
          <InfoRow
            key={row.id}
            icon={<Tag className="size-3.5 shrink-0" aria-hidden />}
            label={row.label}
            value={row.value}
            valueClassName={row.value === '—' ? 'text-muted-foreground' : undefined}
          />
        ))}
      </div>
    </div>
  );
}
