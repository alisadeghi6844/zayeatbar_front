import { listingAbsolutePublicFileUrl } from '@/features/browse-layout/lib/listing-catalog-mappers';
import type { Listing, ListingAttribute, ListingMedia } from '@/types';
import { ListingQuantityUnit, parseListingQuantityUnit } from '@/types';

function mediaPublicPath(media: ListingMedia): string | null {
  const fromFile = media.file?.publicPath?.trim();
  if (fromFile) return fromFile;
  const fromMedia = typeof media.publicPath === 'string' ? media.publicPath.trim() : '';
  if (fromMedia) return fromMedia;
  const img = typeof media.imagePath === 'string' ? media.imagePath.trim() : '';
  return img || null;
}

export type ListingGalleryItem = { id: string; url: string };

/** تصاویر آگهی به ترتیب `order` برای گالری جزئیات */
export function listingSortedGalleryItems(listing: Listing): ListingGalleryItem[] {
  const images = (listing.media ?? []).filter((m) => m.mediaType === 'IMAGE');
  if (images.length === 0) return [];
  return [...images]
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
    .map((m) => {
      const raw = mediaPublicPath(m);
      if (!raw) return null;
      return { id: m.id, url: listingAbsolutePublicFileUrl(raw) };
    })
    .filter((x): x is ListingGalleryItem => x != null);
}

function quantityUnitLabelFa(unit: ListingQuantityUnit): string {
  switch (unit) {
    case ListingQuantityUnit.TON:
      return 'تن';
    case ListingQuantityUnit.KILOGRAM:
      return 'کیلوگرم';
    case ListingQuantityUnit.NUMBER:
      return 'عدد';
    default:
      return '';
  }
}

export function listingQuantityDisplay(listing: Listing): string {
  const qty = String(listing.quantity ?? '').trim();
  if (!qty) return '—';
  const unit = parseListingQuantityUnit(String(listing.unit));
  const u = quantityUnitLabelFa(unit);
  const faQty = qty.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)] ?? d);
  return u ? `${faQty}\u00A0${u}` : faQty;
}

function attrDisplayValue(a: ListingAttribute): string {
  if (a.option?.label?.trim()) return a.option.label.trim();
  if (a.valueText != null && String(a.valueText).trim()) return String(a.valueText).trim();
  if (a.valueNumber != null && String(a.valueNumber).trim()) {
    const n = Number(a.valueNumber);
    if (Number.isFinite(n)) return n.toLocaleString('fa-IR');
    return String(a.valueNumber);
  }
  if (a.valueBoolean === true) return 'بله';
  if (a.valueBoolean === false) return 'خیر';
  if (a.valueJson != null && a.valueJson !== '') {
    if (typeof a.valueJson === 'string') return a.valueJson.trim() || '—';
    if (typeof a.valueJson === 'number' && Number.isFinite(a.valueJson)) {
      return a.valueJson.toLocaleString('fa-IR');
    }
    if (typeof a.valueJson === 'boolean') return a.valueJson ? 'بله' : 'خیر';
    try {
      return JSON.stringify(a.valueJson);
    } catch {
      return '—';
    }
  }
  return '—';
}

function attributeLabel(a: ListingAttribute): string {
  const name = a.attribute?.name?.trim();
  if (name) return name;
  const key = a.attribute?.key?.trim();
  if (key) return key;
  return 'ویژگی';
}

function attributeSortKey(a: ListingAttribute): number {
  const o = a.attribute?.order;
  return typeof o === 'number' && Number.isFinite(o) ? o : 9999;
}

export type ListingDetailSpecRow = { id: string; label: string; value: string };

/** ردیف‌های ویژگی (اتریبیوت) آگهی — عنوان از `attribute.name` و مقدار از option / متن / عدد / بول / JSON */
export function listingDetailSpecRows(listing: Listing): ListingDetailSpecRow[] {
  const attrs = [...(listing.attributes ?? [])].sort((a, b) => {
    const da = attributeSortKey(a) - attributeSortKey(b);
    if (da !== 0) return da;
    return a.id.localeCompare(b.id);
  });
  const rows: ListingDetailSpecRow[] = [];
  for (const a of attrs) {
    const label = attributeLabel(a);
    const value = attrDisplayValue(a);
    rows.push({ id: a.id, label, value });
  }
  return rows;
}
