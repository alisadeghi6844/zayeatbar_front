'use client';

import { useSearchParams } from 'next/navigation';

/** وقتی `edit=1` در query باشد، حالت ویرایش آگهی (GET از /listings/my/:id) */
export function useSaleAdEditMode() {
  const searchParams = useSearchParams();
  const edit = searchParams.get('edit');
  return edit === '1' || edit === 'true';
}
