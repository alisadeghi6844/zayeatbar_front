'use client';

import { PriceForm } from '@/features/pricing/components';
import {
  useCreatePrice,
  usePriceById,
  usePriceHistory,
  useUpdatePrice,
} from '@/features/pricing/hooks';
import type { UpsertPricePayload } from '@/features/pricing/types';
import { useToast } from '@/hooks';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { useRouter, useSearchParams } from 'next/navigation';

export default function PricingCrudPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const id = searchParams.get('id') ?? undefined;
  const isEditing = Boolean(id);

  const { data: priceData, isPending: detailsPending } = usePriceById(id);
  const { data: history = [], isPending: historyPending } = usePriceHistory(id);
  const { mutateAsync: createPrice, isPending: createPending } = useCreatePrice();
  const { mutateAsync: updatePrice, isPending: updatePending } = useUpdatePrice();

  const submitPending = createPending || updatePending;

  const handleSubmit = async (payload: UpsertPricePayload) => {
    try {
      if (isEditing && id) {
        await updatePrice({ id, payload });
        toast({ title: 'Sucesso', description: 'Preço atualizado com sucesso.' });
      } else {
        await createPrice(payload);
        toast({ title: 'Sucesso', description: 'Preço criado com sucesso.' });
      }
      router.push('/dashboard/pricing/table');
    } catch (error) {
      toast({
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Erro ao salvar preço.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-gradient-to-b from-card to-secondary/20 p-4">
        <h1 className="text-xl font-extrabold">{isEditing ? 'Editar Preço' : 'Novo Preço'}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Formulário tipado com validação, feedback de sucesso/erro e histórico de alterações.
        </p>
      </section>

      {detailsPending ? (
        <Card className="p-6 text-sm text-muted-foreground">Carregando detalhes...</Card>
      ) : (
        <PriceForm
          initialData={priceData}
          submitLabel={isEditing ? 'Salvar alterações' : 'Criar preço'}
          loading={submitPending}
          onSubmit={handleSubmit}
          onCancel={() => router.push('/dashboard/pricing/table')}
        />
      )}

      {isEditing ? (
        <Card className="space-y-3 p-4">
          <h2 className="text-base font-bold">Histórico de alterações</h2>
          {historyPending ? (
            <p className="text-sm text-muted-foreground">Carregando histórico...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem histórico registrado.</p>
          ) : (
            <div className="space-y-2">
              {history.map((entry) => (
                <div key={entry.id} className="rounded-md border border-border p-3 text-sm">
                  <p className="font-semibold">
                    {entry.oldValue} {'->'} {entry.newValue}
                  </p>
                  <p className="text-muted-foreground">
                    {entry.changedBy} -{' '}
                    {new Intl.DateTimeFormat('fa-IR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(entry.changedAt))}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/dashboard/pricing/table')}
        >
          Voltar para tabela
        </Button>
      </div>
    </div>
  );
}
