'use client';

import { postAdFinalizePath, postAdFlowPath } from '@/features/post-ad/utils/listing-ad-routes';
import { useToast } from '@/hooks';
import { useClientCategories, useDeleteListing } from '@/hooks/queries';
import { DataTableCard } from '@/shared/components/common/data-table-card';
import { ValidatedInput } from '@/shared/components/common/validated-input';
import { Skeleton } from '@/shared/components/loading-skeleton';
import type { ClientCategory, Listing, ListingStatus, ListingType } from '@/types';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/ui/modal';
import { AppSelect, type SelectOption } from '@/ui/select';
import { getListingExpiryDisplay } from '@/utils';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Clock,
  Eye,
  Layers3,
  MapPin,
  Pencil,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

const pageSizeOptions: SelectOption<'5' | '10' | '15'>[] = [
  { value: '5', label: '۵ ردیف' },
  { value: '10', label: '۱۰ ردیف' },
  { value: '15', label: '۱۵ ردیف' },
];

function flattenCategoriesForSelect(
  nodes: ClientCategory[],
  prefix = ''
): Array<{ id: string; label: string }> {
  const out: Array<{ id: string; label: string }> = [];
  for (const node of nodes) {
    const label = prefix ? `${prefix} › ${node.name}` : node.name;
    out.push({ id: node.id, label });
    if (node.children?.length) {
      out.push(...flattenCategoriesForSelect(node.children, label));
    }
  }
  return out;
}

function toPersianDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function ListingExpiryCell({ item }: { item: Listing }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (item.status !== 'APPROVED' || !item.expiresAt) return;
    if (item.isExpired === true) return;
    const end = new Date(item.expiresAt).getTime();
    if (Number.isNaN(end) || end <= Date.now()) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 60_000);
    return () => window.clearInterval(id);
  }, [item.status, item.expiresAt, item.isExpired]);

  const display = useMemo(() => {
    if (tick < 0) return getListingExpiryDisplay(item); // technically using tick
    return getListingExpiryDisplay(item);
  }, [item, tick]);

  if (display.kind === 'na') {
    return <span className="text-sm text-muted-foreground">—</span>;
  }
  if (display.kind === 'expired') {
    return (
      <Badge className="bg-muted text-muted-foreground ring-1 ring-border text-sm">
        {display.label}
      </Badge>
    );
  }
  return (
    <div className="flex items-start gap-1.5">
      <Clock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <p className="text-sm leading-6 text-foreground">{display.label}</p>
    </div>
  );
}

/** API ممکن است camelCase یا snake_case بفرستد */
function listingRejectReason(item: Listing | null | undefined): string | null {
  if (!item) return null;
  const raw =
    item.rejectReason ??
    (item as unknown as { reject_reason?: string | null }).reject_reason ??
    null;
  if (typeof raw !== 'string') return null;
  const t = raw.trim();
  return t.length ? t : null;
}

function statusMeta(status: ListingStatus) {
  switch (status) {
    case 'PENDING':
      return {
        text: 'در انتظار تایید',
        className: 'bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/25',
      };
    case 'APPROVED':
      return {
        text: 'تایید شده',
        className: 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/20',
      };
    case 'REJECTED':
      return {
        text: 'رد شده',
        className: 'bg-destructive/10 text-destructive ring-1 ring-destructive/20',
      };
    default:
      return { text: status, className: 'bg-muted text-muted-foreground ring-1 ring-border' };
  }
}

interface ListingsCrudTableProps {
  /** نوع آگهی برای لینک ویرایش/مشاهده در فرم ثبت آگهی */
  listingType: ListingType;
  /** دادهٔ خام از API — بدون فیلتر سمت کلاینت */
  items: Listing[];
  /** فیلتر عنوان — مقدار با API (query) اعمال می‌شود */
  titleQuery?: string;
  onTitleQueryChange?: (value: string) => void;
  /** فیلتر دسته — `GET /listings/my?categoryId=...` */
  categoryId?: string;
  onCategoryIdChange?: (value: string) => void;
  /** وقتی فیلتر فعال است نمایش داده می‌شود */
  showClearFilters?: boolean;
  onClearFilters?: () => void;
  /** سورت API روی `createdAt` — از query صفحه */
  createdAtSortOrder?: 'asc' | 'desc' | null;
  onCreatedAtSortClick?: () => void;
  title: string;
  subtitle?: string;
  emptyTitle: string;
  emptyDescription: string;
}

export function ListingsCrudTable({
  listingType,
  items,
  titleQuery = '',
  onTitleQueryChange,
  categoryId = '',
  onCategoryIdChange,
  showClearFilters = false,
  onClearFilters,
  createdAtSortOrder = null,
  onCreatedAtSortClick,
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
}: ListingsCrudTableProps) {
  const postAdFlow = postAdFlowPath(listingType);
  const postAdFinalize = postAdFinalizePath(listingType);
  const { toast } = useToast();
  const { mutateAsync: deleteListing, isPending: isDeletePending } = useDeleteListing();
  const { data: categories = [], isLoading: categoriesLoading } = useClientCategories();

  const categoryOptions = useMemo(() => {
    const flat = flattenCategoriesForSelect(categories);
    const opts: SelectOption<string>[] = [{ value: '', label: 'همه دسته‌ها' }];
    for (const row of flat) {
      opts.push({ value: row.id, label: row.label });
    }
    return opts;
  }, [categories]);

  const [listingToDelete, setListingToDelete] = useState<Listing | null>(null);
  const [rejectReasonListing, setRejectReasonListing] = useState<Listing | null>(null);

  async function handleDelete() {
    if (!listingToDelete) return;
    try {
      await deleteListing(listingToDelete.id);
      toast({ title: 'حذف شد', description: 'آگهی با موفقیت حذف شد.' });
      setListingToDelete(null);
    } catch {
      toast({ title: 'خطا', description: 'حذف آگهی ناموفق بود.', variant: 'destructive' });
    }
  }

  return (
    <>
      <DataTableCard
        items={items}
        title={title}
        subtitle={subtitle}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyColSpan={7}
        pageSizeOptions={pageSizeOptions}
        defaultPageSize={10}
        toolbarExtra={
          <div className="flex w-full min-w-0 items-center gap-2">
            {onTitleQueryChange ? (
              <ValidatedInput
                value={titleQuery}
                onChange={(e) => onTitleQueryChange(e.target.value)}
                placeholder="عنوان"
                aria-label="فیلتر عنوان"
                containerClassName=" min-w-[160px] shrink-0 sm:min-w-[180px]"
                className="h-10 border-muted-foreground/25 pr-3 shadow-sm focus-visible:border-primary"
              />
            ) : null}
            {onCategoryIdChange ? (
              categoriesLoading ? (
                <Skeleton
                  className="h-10 min-w-[200px] shrink-0 rounded-md border border-muted-foreground/20"
                  aria-hidden
                />
              ) : (
                <AppSelect
                  compact
                  options={categoryOptions}
                  value={categoryOptions.find((o) => o.value === categoryId) ?? categoryOptions[0]}
                  onChange={(next) => onCategoryIdChange(next?.value ?? '')}
                  placeholder="دسته‌بندی"
                  aria-label="فیلتر دسته‌بندی"
                  containerClassName="min-w-[160px] shrink-0 sm:min-w-[180px] max-w-[220px]"
                />
              )
            ) : null}
            {showClearFilters && onClearFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 shrink-0 whitespace-nowrap px-3 text-sm font-semibold"
                onClick={onClearFilters}
              >
                برداشتن فیلتر
              </Button>
            ) : null}
            <Button
              asChild
              size="sm"
              className="h-10 shrink-0 gap-1.5 whitespace-nowrap px-4 text-sm font-bold shadow-sm"
            >
              <Link href={postAdFlow}>
                <PlusCircle className="size-4 shrink-0" aria-hidden />
                {listingType === 'BUY' ? 'ثبت آگهی خرید' : 'ثبت آگهی فروش'}
              </Link>
            </Button>
          </div>
        }
        itemNoun="آگهی"
        renderTableHead={() => (
          <tr>
            <th className="px-5 py-3 text-sm font-extrabold text-muted-foreground">عنوان و دسته</th>
            <th className="px-5 py-3 text-sm font-extrabold text-muted-foreground">موقعیت</th>
            <th className="px-5 py-3 text-start text-sm font-extrabold text-muted-foreground">
              {onCreatedAtSortClick ? (
                <button
                  type="button"
                  onClick={onCreatedAtSortClick}
                  className="inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-sm font-extrabold text-muted-foreground transition hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label="مرتب‌سازی بر اساس تاریخ ثبت"
                >
                  تاریخ ثبت
                  {createdAtSortOrder === 'asc' ? (
                    <ArrowUp className="size-3.5 shrink-0 opacity-80" aria-hidden />
                  ) : createdAtSortOrder === 'desc' ? (
                    <ArrowDown className="size-3.5 shrink-0 opacity-80" aria-hidden />
                  ) : (
                    <ArrowUpDown className="size-3.5 shrink-0 opacity-50" aria-hidden />
                  )}
                </button>
              ) : (
                'تاریخ ثبت'
              )}
            </th>
            <th className="px-5 py-3 text-sm font-extrabold text-muted-foreground">وضعیت</th>
            <th className="px-5 py-3 text-sm font-extrabold text-muted-foreground">پایان اعتبار</th>
            <th className="px-5 py-3 text-sm font-extrabold text-muted-foreground">نمایش</th>
            <th className="px-5 py-3 text-sm font-extrabold text-muted-foreground">عملیات</th>
          </tr>
        )}
        renderRow={(item) => {
          const status = statusMeta(item.status);
          const isBusy = isDeletePending;
          const categoryLabel = item.category?.name ?? `شناسه ${item.categoryId.slice(0, 8)}`;
          const provinceLabel = item.provinceName ?? item.province;
          const cityLabel = item.cityName ?? item.city;
          const listingActive = item.isActive ?? true;
          return (
            <tr className="border-b border-border last:border-b-0">
              <td className="px-5 py-4 align-middle">
                <p className="max-w-[340px] truncate text-base font-extrabold text-foreground">
                  {item.title}
                </p>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <Layers3 className="size-3.5" />
                  {categoryLabel}
                </p>
              </td>
              <td className="px-5 py-4 align-middle">
                <p className="inline-flex items-center gap-1 text-base text-muted-foreground">
                  <MapPin className="size-3.5" />
                  {provinceLabel}، {cityLabel}
                </p>
              </td>
              <td className="px-5 py-4 align-middle">
                <p className="inline-flex items-center gap-1 text-base text-muted-foreground">
                  <Calendar className="size-3.5" />
                  {toPersianDate(item.createdAt)}
                </p>
              </td>
              <td className="px-5 py-4 align-middle">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <Badge className={`${status.className} shrink-0 text-sm`}>{status.text}</Badge>
                  {item.status === 'REJECTED' ? (
                    <button
                      type="button"
                      className="inline-flex min-w-0 max-w-[min(100%,220px)] items-center gap-1 text-start text-[11px] font-medium leading-snug text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition hover:text-destructive hover:decoration-destructive/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      onClick={() => setRejectReasonListing(item)}
                    >
                      <AlertCircle className="size-3 shrink-0 text-destructive/80" aria-hidden />
                      <span className="min-w-0 truncate">
                        {listingRejectReason(item) ?? 'علت رد'}
                      </span>
                    </button>
                  ) : null}
                </div>
              </td>
              <td className="px-5 py-4 align-middle">
                <ListingExpiryCell item={item} />
              </td>
              <td className="px-5 py-4 align-middle">
                <Badge
                  className={
                    listingActive
                      ? 'bg-sky-500/15 text-sky-800 ring-1 ring-sky-500/25 text-sm'
                      : 'bg-muted text-muted-foreground ring-1 ring-border text-sm'
                  }
                >
                  {listingActive ? 'فعال' : 'غیرفعال'}
                </Badge>
              </td>
              <td className="px-5 py-4 align-middle">
                <div className="flex items-center gap-2">
                  <Button
                    size="icon-sm"
                    variant="secondary"
                    className="h-8 w-8 rounded-lg border border-emerald-500/25 bg-gradient-to-b from-emerald-500/15 to-emerald-500/5 text-emerald-700 shadow-[0_10px_22px_rgba(16,185,129,0.18)] hover:brightness-110 hover:shadow-[0_14px_30px_rgba(16,185,129,0.28)] transition disabled:opacity-60"
                    asChild
                    aria-label="مشاهده آگهی"
                  >
                    <Link href={`${postAdFinalize}?listingId=${item.id}&edit=1`}>
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="secondary"
                    className="h-8 w-8 rounded-lg border border-primary/25 bg-gradient-to-b from-primary/20 to-primary/5 text-primary shadow-[0_10px_22px_rgba(249,115,22,0.18)] hover:brightness-110 hover:shadow-[0_14px_30px_rgba(249,115,22,0.28)] transition disabled:opacity-60"
                    asChild
                    aria-label="ویرایش آگهی"
                  >
                    <Link href={`${postAdFlow}?listingId=${item.id}&edit=1&step=1`}>
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="secondary"
                    className="h-8 w-8 rounded-lg border border-destructive/25 bg-gradient-to-b from-destructive/20 to-destructive/5 text-destructive shadow-[0_10px_22px_rgba(239,68,68,0.18)] hover:brightness-110 hover:shadow-[0_14px_30px_rgba(239,68,68,0.28)] transition disabled:opacity-60"
                    disabled={isBusy}
                    onClick={() => setListingToDelete(item)}
                    aria-label="حذف آگهی"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </td>
            </tr>
          );
        }}
        getRowKey={(item) => item.id}
      />

      <Modal
        open={!!rejectReasonListing}
        onOpenChange={(open) => {
          if (!open) setRejectReasonListing(null);
        }}
      >
        <ModalContent className="max-w-md" showCloseButton>
          <ModalHeader>
            <ModalTitle>علت رد آگهی</ModalTitle>
            <ModalDescription className="sr-only">
              نمایش دلیل رد شدن آگهی توسط ادمین
            </ModalDescription>
          </ModalHeader>
          <div className="mt-2 space-y-3 text-start text-sm leading-7 text-foreground">
            {rejectReasonListing?.title ? (
              <p className="font-extrabold text-foreground">{rejectReasonListing.title}</p>
            ) : null}
            {listingRejectReason(rejectReasonListing) ? (
              <p className="whitespace-pre-wrap rounded-lg border border-border/80 bg-muted/40 p-3 text-[13px] leading-7">
                {listingRejectReason(rejectReasonListing)}
              </p>
            ) : (
              <p className="text-muted-foreground">دلیلی از طرف سیستم ثبت نشده است.</p>
            )}
          </div>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setRejectReasonListing(null)}>
              بستن
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal
        open={!!listingToDelete}
        onOpenChange={(open) => {
          if (!open) setListingToDelete(null);
        }}
      >
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle>حذف آگهی</ModalTitle>
            <ModalDescription className="mt-3">
              آیا از حذف آگهی
              <span className="mx-2 inline-block align-middle font-extrabold text-foreground">
                {listingToDelete?.title ?? ''}
              </span>
              مطمئن هستید؟ این عملیات قابل بازگشت نیست.
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setListingToDelete(null)}
              disabled={isDeletePending}
            >
              انصراف
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              loading={isDeletePending}
            >
              حذف آگهی
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
