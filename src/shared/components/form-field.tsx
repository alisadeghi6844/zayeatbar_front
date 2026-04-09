'use client';

import { Input } from '@/ui/input';
import { Label } from '@/ui/label';
import { cn } from '@/utils';
import type React from 'react';
import { useFormContext } from 'react-hook-form';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label?: string;
  description?: string;
  required?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  description,
  required,
  className,
  ...props
}) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  return (
    <div className="space-y-2">
      {label && (
        <Label
          htmlFor={name}
          className={required ? "after:content-['*'] after:ml-0.5 after:text-red-500" : ''}
        >
          {label}
        </Label>
      )}
      <Input
        id={name}
        {...register(name)}
        className={cn(error && 'border-red-500 focus-visible:ring-red-500', className)}
        {...props}
      />
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {error && <p className="text-sm text-red-500">{error.message as string}</p>}
    </div>
  );
};
