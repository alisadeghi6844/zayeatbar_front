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
}: CategoryFieldProps) {
  return (
    <div className={className}>
      <div className="space-y-3">
        <p className="text-[15px] font-semibold text-foreground">
          دسته‌بندی {required ? <span className="mr-1 text-destructive">*</span> : null}
        </p>
        <CategoryTree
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
