'use client';

import type { PriceStatus } from '@/features/pricing/types';
import { SearchInput } from '@/ui/search-input';
import { AppSelect } from '@/ui/select';

interface TableToolbarProps {
  search: string;
  status: PriceStatus | 'ALL';
  category: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: PriceStatus | 'ALL') => void;
  onCategoryChange: (value: string) => void;
}

export function TableToolbar({
  search,
  status,
  category,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
}: TableToolbarProps) {
  return (
    <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3">
      <SearchInput
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Buscar por nome"
        aria-label="Buscar na tabela"
      />
      <AppSelect
        compact
        options={[
          { value: 'ALL', label: 'Todos status' },
          { value: 'ACTIVE', label: 'Ativo' },
          { value: 'INACTIVE', label: 'Inativo' },
          { value: 'ARCHIVED', label: 'Arquivado' },
        ]}
        value={
          [
            { value: 'ALL', label: 'Todos status' },
            { value: 'ACTIVE', label: 'Ativo' },
            { value: 'INACTIVE', label: 'Inativo' },
            { value: 'ARCHIVED', label: 'Arquivado' },
          ].find((row) => row.value === status) ?? null
        }
        onChange={(next) => onStatusChange((next?.value ?? 'ALL') as PriceStatus | 'ALL')}
        aria-label="Filtrar por status"
      />
      <SearchInput
        value={category}
        onChange={(event) => onCategoryChange(event.target.value)}
        placeholder="Categoria"
        aria-label="Filtrar por categoria"
      />
    </div>
  );
}
