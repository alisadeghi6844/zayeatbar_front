'use client';

import { normalizeListingPriceUnitForForm } from '@/shared/constants/sale-ad';
import {
  type CategoryAttributeType,
  type Listing,
  type ListingAttributeInput,
  type ListingPriceType,
  type ListingPriceUnit,
  ListingQuantityUnit,
  parseListingQuantityUnit,
} from '@/types';
import { create } from 'zustand';

export type SaleAdAttributeValue = string | number | boolean | null;

type SaleAdStore = {
  currentStep: number;
  maxCompletedStep: number;
  title: string;
  categoryId: string;
  categoryPath: string[];
  quantity: string;
  unit: ListingQuantityUnit;
  province: string;
  city: string;
  description: string;
  priceType: ListingPriceType;
  priceAmount: string;
  priceUnit: ListingPriceUnit;
  /** نمایش فعال در لیست/سایت */
  isActive: boolean;
  attributes: Record<string, SaleAdAttributeValue>;

  setTitle: (title: string) => void;
  setCategory: (categoryId: string, categoryPath: string[]) => void;
  setQuantity: (quantity: string) => void;
  setUnit: (unit: ListingQuantityUnit) => void;
  setProvince: (province: string) => void;
  setCity: (city: string) => void;
  setDescription: (description: string) => void;
  setPriceType: (priceType: ListingPriceType) => void;
  setPriceAmount: (priceAmount: string) => void;
  setPriceUnit: (priceUnit: ListingPriceUnit) => void;
  setIsActive: (value: boolean) => void;
  setAttributeValue: (attributeId: string, value: SaleAdAttributeValue) => void;
  setStep: (step: number) => void;
  hydrateFromListing: (listing: Listing) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  reset: () => void;
};

const initialState = {
  currentStep: 1,
  maxCompletedStep: 0,
  title: '',
  categoryId: '',
  categoryPath: [],
  quantity: '',
  unit: ListingQuantityUnit.TON,
  province: '',
  city: '',
  description: '',
  priceType: 'FIXED' as ListingPriceType,
  priceAmount: '',
  priceUnit: 'TOMAN_PER_TON' as ListingPriceUnit,
  isActive: true,
  attributes: {},
};

export const useSaleAdStore = create<SaleAdStore>((set) => ({
  ...initialState,

  setTitle: (title) => set({ title }),
  setCategory: (categoryId, categoryPath) => set({ categoryId, categoryPath }),
  setQuantity: (quantity) => set({ quantity }),
  setUnit: (unit) => set({ unit }),
  setProvince: (province) => set({ province }),
  setCity: (city) => set({ city }),
  setDescription: (description) => set({ description }),
  setPriceType: (priceType) => set({ priceType }),
  setPriceAmount: (priceAmount) => set({ priceAmount }),
  setPriceUnit: (priceUnit) => set({ priceUnit }),
  setIsActive: (isActive) => set({ isActive }),
  setAttributeValue: (attributeId, value) =>
    set((state) => ({
      attributes: { ...state.attributes, [attributeId]: value },
    })),
  setStep: (step) =>
    set((state) => {
      const boundedStep = Math.min(3, Math.max(1, step));
      return {
        currentStep: boundedStep,
        maxCompletedStep: Math.max(state.maxCompletedStep, boundedStep - 1),
      };
    }),
  hydrateFromListing: (listing) => {
    const qtyUnit = parseListingQuantityUnit(listing.unit);
    return set({
      title: listing.title ?? '',
      categoryId: listing.categoryId ?? '',
      categoryPath: [],
      quantity: String(listing.quantity ?? ''),
      unit: qtyUnit,
      province: listing.province ?? '',
      city: listing.city ?? '',
      description: listing.description ?? '',
      priceType: listing.priceType ?? 'FIXED',
      priceAmount:
        listing.priceAmount === null || listing.priceAmount === undefined
          ? ''
          : String(listing.priceAmount),
      priceUnit: normalizeListingPriceUnitForForm(qtyUnit, listing.priceUnit ?? undefined),
      isActive: listing.isActive !== false,
      attributes: Object.fromEntries(
        (listing.attributes ?? []).map((item) => [
          item.attributeId,
          item.valueText ?? item.valueNumber ?? item.valueBoolean ?? null,
        ])
      ),
    });
  },
  goToNextStep: () =>
    set((state) => {
      const nextStep = Math.min(3, state.currentStep + 1);
      return {
        currentStep: nextStep,
        maxCompletedStep: Math.max(state.maxCompletedStep, nextStep - 1),
      };
    }),
  goToPreviousStep: () =>
    set((state) => {
      const prevStep = Math.max(1, state.currentStep - 1);
      return {
        currentStep: prevStep,
        maxCompletedStep: Math.max(state.maxCompletedStep, prevStep - 1),
      };
    }),
  reset: () => set(initialState),
}));

export function buildListingAttributesPayload(
  attributeMeta: { id: string; type: CategoryAttributeType }[],
  values: Record<string, SaleAdAttributeValue>
): ListingAttributeInput[] {
  const out: ListingAttributeInput[] = [];

  for (const { id, type } of attributeMeta) {
    const rawValue = values[id];
    if (rawValue === undefined || rawValue === null || rawValue === '') continue;

    if (type === 'NUMBER') {
      const parsed = Number(rawValue);
      if (Number.isNaN(parsed)) continue;
      out.push({ attributeId: id, valueNumber: parsed });
      continue;
    }

    if (type === 'BOOLEAN') {
      out.push({ attributeId: id, valueBoolean: Boolean(rawValue) });
      continue;
    }

    out.push({ attributeId: id, valueText: String(rawValue) });
  }

  return out;
}
