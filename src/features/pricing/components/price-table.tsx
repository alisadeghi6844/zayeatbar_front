'use client';

import { Skeleton } from '@/components/loading-skeleton';
import type { PriceItem } from '@/features/pricing/types';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { ArrowUpDown, Pencil, Trash2 } from 'lucide-react';
import { PaginationControl } from './pagination-control';
import { StatusBadge } from './status-badge';

interface PriceTableProps {
  items: PriceItem[];
  loading: boolean;
  errorMessage?: string;
  page: number;
  pageSize: number;
  totalPages: number;
  total: number;
  onSort: (field: 'name' | 'category' | 'price' | 'updatedAt') => void;
  onEdit: (item: PriceItem) => void;
  onDelete: (item: PriceItem) => void;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function PriceTable({
  items,
  loading,
  errorMessage,
  page,
  pageSize,
  totalPages,
  total,
  onSort,
  onEdit,
  onDelete,
  onRetry,
  onPageChange,
  onPageSizeChange,
}: PriceTableProps) {
  if (loading) {
    return (
      <Card className="p-4">
        <div className="space-y-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Card className="flex flex-col items-center gap-4 p-8 text-center">
        <p className="text-sm text-destructive">{errorMessage}</p>
        <Button type="button" onClick={onRetry}>
          Tentar novamente
        </Button>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-muted-foreground">
        Nenhum preço encontrado para os filtros selecionados.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-right">
          <thead className="bg-secondary/35">
            <tr>
              {[
                ['name', 'Nome'],
                ['category', 'Categoria'],
                ['price', 'Preço'],
                ['updatedAt', 'Atualizado em'],
              ].map(([key, label]) => (
                <th key={key} className="px-4 py-3 text-sm font-bold text-muted-foreground">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1"
                    onClick={() => onSort(key as 'name' | 'category' | 'price' | 'updatedAt')}
                  >
                    {label}
                    <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 text-sm font-bold text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-sm font-bold text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-border">
                <td className="px-4 py-3 text-sm font-semibold">{item.name}</td>
                <td className="px-4 py-3 text-sm">{item.category}</td>
                <td className="px-4 py-3 text-sm">
                  {new Intl.NumberFormat('fa-IR').format(item.amount)} {item.currency} / {item.unit}
                </td>
                <td className="px-4 py-3 text-sm">
                  {new Intl.DateTimeFormat('fa-IR', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(item.updatedAt))}
                </td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon-sm"
                      variant="outline"
                      onClick={() => onEdit(item)}
                      aria-label="Editar"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="destructive"
                      onClick={() => onDelete(item)}
                      aria-label="Excluir"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PaginationControl
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </Card>
  );
}
