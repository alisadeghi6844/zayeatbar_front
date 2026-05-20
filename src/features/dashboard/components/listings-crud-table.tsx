'use client';

import {
  BrowseFilterCategoryTree,
  BrowseFilterCategoryTreeSkeleton,
} from '@/features/browse-layout/components/browse-filter-category-tree';
import { listingPrimaryImageUrl } from '@/features/browse-layout/lib/listing-catalog-mappers';
import { postAdFlowPath } from '@/features/post-ad/utils/listing-ad-routes';
import { useToast } from '@/hooks';
import { useClientCategories, useDeleteListing } from '@/hooks/queries';
import { DataTableCard } from '@/shared/components/common/data-table-card';
import { ValidatedInput } from '@/shared/components/common/validated-input';
import { Skeleton } from '@/shared/components/loading-skeleton';
import { ROUTES } from '@/shared/constants';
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
import type { SelectOption } from '@/ui/select';
import { getListingExpiryDisplay } from '@/utils';
import { formatFaDateInIran } from '@/utils';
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

function dashboardMyListingHref(type: ListingType, id: string) {
  return type === 'SELL'
    ? ROUTES.DASHBOARD_MY_LISTING_SELL_DETAIL(id)
    : ROUTES.DASHBOARD_MY_LISTING_BUY_DETAIL(id);
}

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
  return formatFaDateInIran(value, '-');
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
    <div className="space-y-1">
      <p className="text-[11px] font-semibold text-muted-foreground">زمان باقی‌مانده از آگهی</p>
      <div className="flex items-start gap-1.5">
        <Clock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        <p className="text-sm leading-6 text-foreground">{display.label}</p>
      </div>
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
  /** اسکرول بی‌نهایت سمت والد (بدون فوتر تعداد ردیف) */
  infiniteScroll?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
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
  infiniteScroll = false,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}: ListingsCrudTableProps) {
  const postAdFlow = postAdFlowPath(listingType);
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
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const selectedCategoryLabel = useMemo(() => {
    const match = categoryOptions.find((o) => o.value === categoryId);
    return match?.label ?? 'همه دسته‌ها';
  }, [categoryOptions, categoryId]);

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
        showPaginationFooter={!infiniteScroll}
        onEndReached={infiniteScroll ? onLoadMore : undefined}
        hasMore={infiniteScroll ? hasMore : false}
        isLoadingMore={infiniteScroll ? isLoadingMore : false}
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
                containerClassName="min-w-[140px] flex-1 sm:min-w-[180px]"
                className="h-10 border-muted-foreground/25 pr-3 shadow-sm focus-visible:border-primary"
              />
            ) : null}
            {onCategoryIdChange ? (
              categoriesLoading ? (
                <Skeleton
                  className="h-10 min-w-[180px] rounded-md border border-muted-foreground/20"
                  aria-hidden
                />
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 min-w-[150px] shrink-0 justify-between gap-2 px-3 text-sm font-semibold sm:min-w-[170px]"
                  onClick={() => setIsCategoryModalOpen(true)}
                  aria-label="انتخاب دسته‌بندی"
                >
                  <span className="truncate">دسته: {selectedCategoryLabel}</span>
                </Button>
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
            {onCreatedAtSortClick ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hidden h-10 shrink-0 gap-1.5 whitespace-nowrap px-3 text-sm font-semibold md:inline-flex"
                onClick={onCreatedAtSortClick}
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
              </Button>
            ) : null}
            <Button
              asChild
              size="sm"
              className="hidden h-10 gap-1.5 whitespace-nowrap px-4 text-sm font-bold shadow-sm md:inline-flex"
            >
              <Link href={postAdFlow}>
                <PlusCircle className="size-4 shrink-0" aria-hidden />
                {listingType === 'BUY' ? 'ثبت رایگان آگهی خرید' : 'ثبت رایگان آگهی فروش'}
              </Link>
            </Button>
          </div>
        }
        itemNoun="آگهی"
        renderTableHead={() => null}
        renderCard={(item) => {
          const status = statusMeta(item.status);
          const isBusy = isDeletePending;
          const categoryLabel = item.category?.name ?? `شناسه ${item.categoryId.slice(0, 8)}`;
          const provinceLabel = item.provinceName ?? item.province;
          const cityLabel = item.cityName ?? item.city;
          return (
            <div className="relative overflow-hidden rounded-xl border border-border bg-background shadow-sm">
              <Link
                href={dashboardMyListingHref(listingType, item.id)}
                className="absolute inset-0 z-0"
                aria-label={`باز کردن ${item.title}`}
                prefetch={false}
              />
              <div className="relative z-[1]">
                <div className="pointer-events-none relative h-[148px] w-full bg-muted/40">
                  <img
                    src={listingPrimaryImageUrl(item)}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/55 to-transparent" />
                  <div className="absolute left-2 top-2">
                    <Badge className={`${status.className} text-xs`}>{status.text}</Badge>
                  </div>
                </div>

                <div className="pointer-events-none p-3">
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[15px] font-extrabold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <Layers3 className="size-3.5" />
                      {categoryLabel}
                    </p>
                  </div>
                </div>

                <div className="pointer-events-none mt-2 grid gap-1.5 px-3 text-xs text-muted-foreground sm:grid-cols-2">
                  <p className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {provinceLabel}، {cityLabel}
                  </p>
                  <p className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    {toPersianDate(item.createdAt)}
                  </p>
                </div>

                {item.status === 'REJECTED' ? (
                  <div className="pointer-events-auto mt-1 px-3">
                    <button
                      type="button"
                      className="inline-flex min-w-0 max-w-[min(100%,220px)] items-center gap-1 text-start text-[11px] font-medium leading-snug text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition hover:text-destructive hover:decoration-destructive/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      onClick={(event) => {
                        event.stopPropagation();
                        setRejectReasonListing(item);
                      }}
                    >
                      <AlertCircle className="size-3 shrink-0 text-destructive/80" aria-hidden />
                      <span className="min-w-0 truncate">
                        {listingRejectReason(item) ?? 'علت رد'}
                      </span>
                    </button>
                  </div>
                ) : null}

                <div className="pointer-events-none mt-2 px-3">
                  <ListingExpiryCell item={item} />
                </div>

                <div className="pointer-events-auto mt-2 flex items-center gap-2 border-t border-dashed border-border px-3 py-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 rounded-lg border border-primary/25 bg-gradient-to-b from-primary/20 to-primary/5 px-3 text-xs font-bold text-primary shadow-[0_10px_22px_rgba(249,115,22,0.18)] transition hover:brightness-110 hover:shadow-[0_14px_30px_rgba(249,115,22,0.28)] disabled:opacity-60"
                    asChild
                    aria-label="ویرایش آگهی"
                  >
                    <Link
                      href={`${postAdFlow}?listingId=${item.id}&edit=1&step=1`}
                      onClick={(event) => event.stopPropagation()}
                    >
                      ویرایش
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 rounded-lg border border-destructive/25 bg-gradient-to-b from-destructive/20 to-destructive/5 px-3 text-xs font-bold text-destructive shadow-[0_10px_22px_rgba(239,68,68,0.18)] transition hover:brightness-110 hover:shadow-[0_14px_30px_rgba(239,68,68,0.28)] disabled:opacity-60"
                    disabled={isBusy}
                    onClick={(event) => {
                      event.stopPropagation();
                      setListingToDelete(item);
                    }}
                    aria-label="حذف آگهی"
                  >
                    حذف
                  </Button>
                </div>
              </div>
            </div>
          );
        }}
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
                    <Link href={dashboardMyListingHref(listingType, item.id)}>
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

      <Modal open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <ModalContent
          className="!right-auto !bottom-auto !left-1/2 !top-1/2 !-translate-x-1/2 !-translate-y-1/2 max-h-[94vh] overflow-hidden p-0 max-w-[560px] max-md:max-h-[min(94dvh,100dvh)]"
          showCloseButton
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
          }}
        >
          <ModalHeader className="border-b border-border px-4 py-3">
            <ModalTitle className="text-base">انتخاب دسته‌بندی</ModalTitle>
          </ModalHeader>
          <div className="max-h-[calc(94vh-64px)] overflow-y-auto p-4 max-md:max-h-[calc(min(94dvh,100dvh)-64px)]">
            {categoriesLoading ? (
              <BrowseFilterCategoryTreeSkeleton rows={9} compact />
            ) : (
              <BrowseFilterCategoryTree
                compact
                categories={categories}
                selectedCategoryId={categoryId || undefined}
                onSelectCategory={(cat) => {
                  onCategoryIdChange?.(cat.id);
                  setIsCategoryModalOpen(false);
                }}
                onClearCategory={() => {
                  onCategoryIdChange?.('');
                  setIsCategoryModalOpen(false);
                }}
              />
            )}
          </div>
        </ModalContent>
      </Modal>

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
