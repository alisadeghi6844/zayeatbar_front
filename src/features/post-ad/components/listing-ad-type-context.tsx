'use client';

import type { ListingType } from '@/types';
import { type ReactNode, createContext, useContext } from 'react';

const ListingAdTypeContext = createContext<ListingType>('SELL');

export function ListingAdTypeProvider({
  value,
  children,
}: {
  value: ListingType;
  children: ReactNode;
}) {
  return <ListingAdTypeContext.Provider value={value}>{children}</ListingAdTypeContext.Provider>;
}

export function useListingAdType(): ListingType {
  return useContext(ListingAdTypeContext);
}
