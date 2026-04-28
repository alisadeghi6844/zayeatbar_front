'use client';

import { Button } from '@/ui/button';
import { AppSelect, type SelectOption } from '@/ui/select';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const pageSizeOptions: SelectOption<'10' | '20' | '50'>[] = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
];

interface PaginationControlProps {
  page: number;
  pageSize: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function PaginationControl({
  page,
  pageSize,
  totalPages,
  total,
  onPageChange,
  onPageSizeChange,
}: PaginationControlProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">Total de {total} registros</p>
      <div className="flex items-center gap-2">
        <AppSelect
          compact
          options={pageSizeOptions}
          value={
            pageSizeOptions.find((row) => Number(row.value) === pageSize) ?? pageSizeOptions[0]
          }
          onChange={(next) => onPageSizeChange(Number(next?.value ?? 10))}
          containerClassName="min-w-[96px]"
          aria-label="Itens por página"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronRight className="size-4" />
        </Button>
        <span className="min-w-16 text-center text-sm font-semibold">
          {page}/{Math.max(totalPages, 1)}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Próxima página"
        >
          <ChevronLeft className="size-4" />
        </Button>
      </div>
    </div>
  );
}
