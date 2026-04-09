import { cn } from '@/utils';
import type React from 'react';

export function LandingContainer({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mx-auto w-full max-w-[1440px] px-6 lg:px-12', className)} {...props} />
  );
}
