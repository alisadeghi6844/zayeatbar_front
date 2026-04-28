'use client';

import { ConfirmDeleteModal, PriceTable, TableToolbar } from '@/features/pricing/components';
import { useDeletePrice, usePriceTable, usePriceTableQueryState } from '@/features/pricing/hooks';
import type { PriceItem } from '@/features/pricing/types';
import { useToast } from '@/hooks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function PricingTablePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [pendingDelete, setPendingDelete] = useState<PriceItem | null>(null);
  const {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setCategory,
    setSort,
    setPage,
    setPageSize,
  } = usePriceTableQueryState();

  const { data, isPending, error, refetch } = usePriceTable(query);
  const { mutateAsync: deletePrice, isPending: deletePending } = useDeletePrice();

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-gradient-to-b from-card to-secondary/20 p-4">
        <h1 className="text-xl font-extrabold">Tabela de Preços</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Busca, filtros, ordenação e paginação com URL compartilhável.
        </p>
      </section>

      <TableToolbar
        search={searchInput}
        status={query.status ?? 'ALL'}
        category={query.category ?? ''}
        onSearchChange={setSearchInput}
        onStatusChange={setStatus}
        onCategoryChange={setCategory}
      />

      <PriceTable
        items={data?.items ?? []}
        loading={isPending}
        errorMessage={error instanceof Error ? error.message : undefined}
        page={data?.page ?? query.page}
        pageSize={data?.pageSize ?? query.pageSize}
        totalPages={data?.totalPages ?? 1}
        total={data?.total ?? 0}
        onSort={setSort}
        onEdit={(item) => router.push(`/dashboard/pricing?id=${item.id}`)}
        onDelete={setPendingDelete}
        onRetry={() => refetch()}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title="Remover preço"
        description={`Tem certeza que deseja remover "${pendingDelete?.name ?? ''}"?`}
        loading={deletePending}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          try {
            await deletePrice(pendingDelete.id);
            toast({ title: 'Sucesso', description: 'Preço removido com sucesso.' });
            setPendingDelete(null);
          } catch (deleteError) {
            toast({
              title: 'Erro',
              description:
                deleteError instanceof Error ? deleteError.message : 'Falha ao remover preço.',
              variant: 'destructive',
            });
          }
        }}
      />
    </div>
  );
}
