import type { ClientCategory } from '@/types';
import { CategoryTree } from './category-tree';

type CategoryFieldProps = {
  required?: boolean;
  hint?: string;
  className?: string;
  categories?: ClientCategory[];
  selectedCategoryId?: string;
  selectedCategoryPath?: string[];
  onSelectCategory?: (category: ClientCategory, path: string[]) => void;
  onClear?: () => void;
  variant?: 'default' | 'compact';
};

export function CategoryField({
  required = true,
  hint,
  className,
  categories,
  selectedCategoryId,
  selectedCategoryPath,
  onSelectCategory,
  onClear,
  variant = 'default',
}: CategoryFieldProps) {
  const compact = variant === 'compact';

  return (
    <div className={className}>
      <div className={compact ? 'space-y-2 max-md:space-y-4 md:space-y-3' : 'space-y-3'}>
        <p
          className={
            compact
              ? 'text-[13px] font-semibold text-foreground max-md:text-[12px] md:text-[15px]'
              : 'text-[15px] font-semibold text-foreground'
          }
        >
          دسته‌بندی {required ? <span className="mr-1 text-destructive">*</span> : null}
        </p>
        <CategoryTree
          variant={variant}
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          selectedCategoryPath={selectedCategoryPath}
          onSelectCategory={onSelectCategory}
          onClear={onClear}
        />
        {hint ? <p className="text-[13px] text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}
