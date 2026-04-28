'use client';

import { Input, type InputProps } from '@/ui/input';
import { cn } from '@/utils';
import type * as React from 'react';

type ValidatedInputProps = InputProps & {
  errorMessage?: string;
  containerClassName?: string;
};

export function ValidatedInput({
  className,
  errorMessage,
  containerClassName,
  ...props
}: ValidatedInputProps) {
  return (
    <div className={cn('space-y-1', containerClassName)}>
      <Input
        {...props}
        className={cn(
          className,
          errorMessage &&
            'border-destructive bg-destructive/10 text-destructive placeholder:text-destructive/70'
        )}
      />
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  );
}

type ValidatedTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  errorMessage?: string;
  containerClassName?: string;
};

export function ValidatedTextarea({
  className,
  errorMessage,
  containerClassName,
  ...props
}: ValidatedTextareaProps) {
  return (
    <div className={cn('space-y-1', containerClassName)}>
      <textarea
        {...props}
        className={cn(
          'flex min-h-[120px] w-full cursor-text rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background transition-colors placeholder:text-muted-foreground/90 focus-visible:border-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className,
          errorMessage &&
            'border-destructive bg-destructive/10 text-destructive placeholder:text-destructive/70'
        )}
      />
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  );
}
