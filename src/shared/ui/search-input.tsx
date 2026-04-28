import { cn } from '@/utils';
import * as React from 'react';
import { Input, type InputProps } from './input';

export type SearchInputProps = Omit<InputProps, 'type'> & {
  /** پیش‌فرض `search` برای کیبورد موبایل */
  type?: Extract<React.HTMLInputTypeAttribute, 'search' | 'text'>;
};

/** اینپوت جستجو با همان استایل پایهٔ `Input` (تولبار، فرم GET). */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, type = 'search', ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type={type}
        className={cn('h-9 min-w-[7rem] w-full max-w-full', className)}
        {...props}
      />
    );
  }
);
SearchInput.displayName = 'SearchInput';
