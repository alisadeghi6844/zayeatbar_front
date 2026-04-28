'use client';

import { Input } from '@/ui/input';
import { cn } from '@/utils';

type PriceInputProps = {
  id?: string;
  value: string;
  onChange: (rawValue: string) => void;
  className?: string;
  placeholder?: string;
  required?: boolean;
  errorMessage?: string;
};

function formatWithGrouping(rawValue: string) {
  if (!rawValue) return '';
  return rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function PriceInput({
  id,
  value,
  onChange,
  className,
  placeholder,
  required,
  errorMessage,
}: PriceInputProps) {
  return (
    <div className="space-y-1">
      <Input
        id={id}
        value={formatWithGrouping(value)}
        onChange={(e) => {
          const rawValue = e.target.value.replace(/[^\d]/g, '');
          onChange(rawValue);
        }}
        inputMode="numeric"
        dir="ltr"
        className={cn(
          className,
          errorMessage &&
            'border-destructive bg-destructive/10 text-destructive placeholder:text-destructive/70'
        )}
        placeholder={placeholder}
        required={required}
      />
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  );
}
