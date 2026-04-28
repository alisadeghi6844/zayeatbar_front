/** نسخهٔ جدید query با سورت تاریخ ثبت؛ اولین بار `asc`، بعد بین asc و desc عوض می‌شود. */
export function toggleMyListingsCreatedAtSort(searchParams: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(searchParams.toString());
  const sortBy = next.get('sortBy');
  const order = (next.get('sortOrder') ?? 'asc').toLowerCase();
  if (sortBy !== 'createdAt') {
    next.set('sortBy', 'createdAt');
    next.set('sortOrder', 'asc');
    return next;
  }
  next.set('sortBy', 'createdAt');
  next.set('sortOrder', order === 'asc' ? 'desc' : 'asc');
  return next;
}

export function parseMyListingsCreatedAtSort(searchParams: URLSearchParams): {
  sortBy?: 'createdAt';
  sortOrder?: 'asc' | 'desc';
} {
  if (searchParams.get('sortBy')?.trim() !== 'createdAt') return {};
  const raw = searchParams.get('sortOrder')?.trim().toLowerCase();
  const sortOrder = raw === 'desc' ? 'desc' : 'asc';
  return { sortBy: 'createdAt', sortOrder };
}
