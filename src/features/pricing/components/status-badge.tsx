import type { PriceStatus } from '@/features/pricing/types';
import { Badge } from '@/ui/badge';

const statusMap: Record<PriceStatus, { label: string; className: string }> = {
  ACTIVE: {
    label: 'Ativo',
    className: 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/20',
  },
  INACTIVE: {
    label: 'Inativo',
    className: 'bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/20',
  },
  ARCHIVED: {
    label: 'Arquivado',
    className: 'bg-muted text-muted-foreground ring-1 ring-border',
  },
};

export function StatusBadge({ status }: { status: PriceStatus }) {
  const meta = statusMap[status];
  return <Badge className={meta.className}>{meta.label}</Badge>;
}
