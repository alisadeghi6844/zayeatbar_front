'use client';

import { AppSelect } from '@/shared/ui/select';
import { useEffect, useState } from 'react';

type SortOption<T extends string> = { value: T; label: string };

export function MinimalSortSelect<T extends string>({
  value,
  options,
  ariaLabel,
  onChange,
}: {
  value: SortOption<T>;
  options: Array<SortOption<T>>;
  ariaLabel: string;
  onChange: (value: T) => void;
}) {
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setPortal(document.body);
  }, []);

  return (
    <AppSelect<T>
      compact
      isSearchable={false}
      menuPortalTarget={portal}
      aria-label={ariaLabel}
      className="w-full min-w-0"
      containerClassName="min-w-[156px] w-[156px] shrink-0 sm:min-w-[170px] sm:w-[170px]"
      options={options}
      value={value}
      onChange={(opt) => onChange(opt?.value ?? options[0].value)}
    />
  );
}
