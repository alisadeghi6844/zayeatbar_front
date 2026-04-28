'use client';

import type { PriceItem, PriceStatus, UpsertPricePayload } from '@/features/pricing/types';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { AppSelect } from '@/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const priceFormSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  category: z.string().min(2, 'Categoria é obrigatória'),
  price: z.coerce.number().min(0, 'Preço deve ser >= 0').max(999999999, 'Preço muito alto'),
  currency: z.string().min(2, 'Moeda é obrigatória'),
  unit: z.string().min(1, 'Unidade é obrigatória'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']),
});

type PriceFormData = z.infer<typeof priceFormSchema>;

interface PriceFormProps {
  initialData?: PriceItem;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (payload: UpsertPricePayload) => Promise<void> | void;
  onCancel: () => void;
}

export function PriceForm({
  initialData,
  submitLabel,
  loading = false,
  onSubmit,
  onCancel,
}: PriceFormProps) {
  const defaultValues = useMemo<PriceFormData>(
    () => ({
      name: initialData?.name ?? '',
      category: initialData?.category ?? '',
      price: initialData?.amount ?? 0,
      currency: initialData?.currency ?? 'IRR',
      unit: initialData?.unit ?? 'kg',
      status: (initialData?.status ?? 'ACTIVE') as PriceStatus,
    }),
    [initialData]
  );

  const form = useForm<PriceFormData>({
    resolver: zodResolver(priceFormSchema),
    defaultValues,
  });

  return (
    <form
      className="space-y-4 rounded-xl border border-border bg-card p-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="name" className="text-sm font-semibold">
            Nome
          </label>
          <Input id="name" {...form.register('name')} />
          {form.formState.errors.name ? (
            <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="category" className="text-sm font-semibold">
            Categoria
          </label>
          <Input id="category" {...form.register('category')} />
          {form.formState.errors.category ? (
            <p className="text-xs text-destructive">{form.formState.errors.category.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="price" className="text-sm font-semibold">
            Preço
          </label>
          <Input id="price" type="number" {...form.register('price')} />
          {form.formState.errors.price ? (
            <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="currency" className="text-sm font-semibold">
            Moeda
          </label>
          <Input id="currency" {...form.register('currency')} />
          {form.formState.errors.currency ? (
            <p className="text-xs text-destructive">{form.formState.errors.currency.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="unit" className="text-sm font-semibold">
            Unidade
          </label>
          <Input id="unit" {...form.register('unit')} />
          {form.formState.errors.unit ? (
            <p className="text-xs text-destructive">{form.formState.errors.unit.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="status" className="text-sm font-semibold">
            Status
          </label>
          <AppSelect
            inputId="status"
            compact
            options={[
              { value: 'ACTIVE', label: 'Ativo' },
              { value: 'INACTIVE', label: 'Inativo' },
              { value: 'ARCHIVED', label: 'Arquivado' },
            ]}
            value={
              [
                { value: 'ACTIVE', label: 'Ativo' },
                { value: 'INACTIVE', label: 'Inativo' },
                { value: 'ARCHIVED', label: 'Arquivado' },
              ].find((row) => row.value === form.watch('status')) ?? null
            }
            onChange={(next) => form.setValue('status', (next?.value ?? 'ACTIVE') as PriceStatus)}
          />
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
