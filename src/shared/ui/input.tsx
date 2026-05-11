import { cn, normalizeLocalizedDigits } from '@/utils';
import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, inputMode, onChange, ...props }, ref) => {
    const shouldNormalizeDigits =
      type === 'number' || type === 'tel' || inputMode === 'numeric' || inputMode === 'decimal';

    return (
      <input
        type={type}
        inputMode={inputMode}
        className={cn(
          'flex h-10 w-full cursor-text rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/90 focus-visible:border-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:max-[998px]:h-9 md:max-[998px]:px-2.5 md:max-[998px]:text-[13px]',
          className
        )}
        ref={ref}
        onChange={(event) => {
          if (shouldNormalizeDigits) {
            const normalizedValue = normalizeLocalizedDigits(event.target.value);
            if (normalizedValue !== event.target.value) {
              event.target.value = normalizedValue;
            }
          }
          onChange?.(event);
        }}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
