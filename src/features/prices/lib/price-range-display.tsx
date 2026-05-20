export function formatPriceToman(value: number): string {
  return Math.round(value).toLocaleString('fa-IR');
}

type PriceRangeCellProps = {
  min: number | null;
  max: number | null;
  className?: string;
};

export function PriceRangeCell({ min, max, className }: PriceRangeCellProps) {
  const minValue = min === null ? 0 : Math.round(min);
  const maxValue = max === null ? 0 : Math.round(max);
  const hasMin = minValue > 0;
  const hasMax = maxValue > 0;

  const badgeClass =
    className ??
    'inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground';

  if (!hasMin && !hasMax) {
    return <span className="text-xs text-muted-foreground">نامشخص</span>;
  }

  if (!hasMin && hasMax) {
    return <span className={badgeClass}>{formatPriceToman(maxValue)} تومان</span>;
  }

  if (hasMin && !hasMax) {
    return <span className={badgeClass}>{formatPriceToman(minValue)} تومان</span>;
  }

  return (
    <span className={badgeClass}>
      {formatPriceToman(minValue)} تا {formatPriceToman(maxValue)} تومان
    </span>
  );
}
