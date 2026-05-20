'use client';

import { type RefObject, useEffect, useRef } from 'react';

const DESKTOP_MEDIA = '(min-width: 1024px)';

function getActiveScrollContainer(
  mobileRef: RefObject<HTMLDivElement | null>,
  desktopRef: RefObject<HTMLDivElement | null>
): HTMLDivElement | null {
  if (typeof window === 'undefined') return null;
  const isDesktop = window.matchMedia(DESKTOP_MEDIA).matches;
  return isDesktop ? desktopRef.current : mobileRef.current;
}

/** اسکرول ظرف نتایج فعال (موبایل یا دسکتاپ) به ابتدای لیست کارت‌ها. */
export function scrollCatalogResultsToTop(
  mobileRef: RefObject<HTMLDivElement | null>,
  desktopRef: RefObject<HTMLDivElement | null>
): void {
  const el = getActiveScrollContainer(mobileRef, desktopRef);
  if (el) el.scrollTop = 0;
}

/**
 * با تغییر فیلتر/جستجو (کلید پایدار کوئری)، لیست کارت‌ها در ظرف اسکرول به بالا برمی‌گردد.
 */
export function useScrollCatalogResultsToTop(
  catalogQueryKey: string,
  mobileScrollRef: RefObject<HTMLDivElement | null>,
  desktopScrollRef: RefObject<HTMLDivElement | null>
): void {
  const previousKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (previousKeyRef.current === null) {
      previousKeyRef.current = catalogQueryKey;
      return;
    }
    if (previousKeyRef.current === catalogQueryKey) return;
    previousKeyRef.current = catalogQueryKey;

    const id = requestAnimationFrame(() => {
      scrollCatalogResultsToTop(mobileScrollRef, desktopScrollRef);
    });
    return () => cancelAnimationFrame(id);
  }, [catalogQueryKey, mobileScrollRef, desktopScrollRef]);
}
