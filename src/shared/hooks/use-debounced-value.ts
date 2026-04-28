'use client';

import { useEffect, useState } from 'react';

/** مقدار `value` را بعد از `delayMs` بدون تغییر ماندن به‌روز می‌کند (برای دیبانس درخواست API). */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
