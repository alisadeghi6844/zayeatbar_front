import { cn } from '@/utils';
import type React from 'react';

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  description?: string;
  headerActions?: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({
  title,
  description,
  headerActions,
  children,
  className,
  ...props
}) => {
  return (
    <section
      className={cn('space-y-4 md:max-[998px]:space-y-4 lg:space-y-6', className)}
      {...props}
    >
      {(title || description || headerActions) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            {title && (
              <h2 className="text-xl font-semibold tracking-tight md:max-[998px]:text-lg">
                {title}
              </h2>
            )}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
        </div>
      )}
      {children}
    </section>
  );
};
