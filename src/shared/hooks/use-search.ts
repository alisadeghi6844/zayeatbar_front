'use client';

import { ROUTES } from '@/constants';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function useSearch(initialQuery = '') {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSubmit = (e?: React.FormEvent, directQuery?: string) => {
    e?.preventDefault();
    const searchTerm = directQuery !== undefined ? directQuery : query;
    const trimmed = searchTerm.trim();
    if (trimmed) {
      router.push(`${ROUTES.LISTINGS}?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(ROUTES.LISTINGS);
    }
  };

  return { query, setQuery, handleSubmit };
}
