import type { ClientCategory } from '@/types';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { cn } from '@/utils';
import { Check, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type CategoryTreeVariant = 'default' | 'compact';

type CategoryTreeProps = {
  categories?: ClientCategory[];
  selectedCategoryId?: string;
  selectedCategoryPath?: string[];
  onSelectCategory?: (category: ClientCategory, path: string[]) => void;
  onClear?: () => void;
  /** استایل فشرده برای فرم ثبت آگهی در موبایل */
  variant?: CategoryTreeVariant;
};

function findPath(
  nodes: ClientCategory[],
  targetId: string,
  parents: string[] = []
): string[] | null {
  for (const node of nodes) {
    const currentPath = [...parents, node.name];
    if (node.id === targetId) return currentPath;
    if (node.children?.length) {
      const found = findPath(node.children, targetId, currentPath);
      if (found) return found;
    }
  }
  return null;
}

function filterCategoryTree(nodes: ClientCategory[], query: string): ClientCategory[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return nodes;

  return nodes.reduce<ClientCategory[]>((acc, node) => {
    const children = node.children ? filterCategoryTree(node.children, normalizedQuery) : [];
    const isMatched = node.name.toLowerCase().includes(normalizedQuery);

    if (isMatched || children.length > 0) {
      acc.push({
        ...node,
        children,
      });
    }

    return acc;
  }, []);
}

function collectExpandableIds(nodes: ClientCategory[]): Set<string> {
  const ids = new Set<string>();

  const walk = (items: ClientCategory[]) => {
    for (const item of items) {
      if (item.children?.length) {
        ids.add(item.id);
        walk(item.children);
      }
    }
  };

  walk(nodes);
  return ids;
}

function CategoryRow({
  node,
  depth,
  expandedIds,
  selectedId,
  onToggle,
  onSelect,
  compact,
}: {
  node: ClientCategory;
  depth: number;
  expandedIds: Set<string>;
  selectedId?: string;
  onToggle: (id: string) => void;
  onSelect: (node: ClientCategory) => void;
  compact: boolean;
}) {
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <div className="space-y-px">
      <div
        className={cn(
          'flex items-center justify-between gap-1 rounded-md px-1.5',
          compact ? 'min-h-[34px] max-md:min-h-[32px]' : 'min-h-[38px] px-2'
        )}
        style={{ paddingRight: depth * (compact ? 10 : 14) }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggle(node.id)}
            className={cn(
              'flex shrink-0 cursor-pointer items-center justify-center rounded-sm bg-secondary text-muted-foreground',
              compact ? 'h-5 w-5 max-md:h-[18px] max-md:w-[18px]' : 'h-6 w-6'
            )}
            aria-label={isExpanded ? 'بستن شاخه' : 'باز کردن شاخه'}
          >
            {isExpanded ? (
              <ChevronDown className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
            ) : (
              <ChevronRight className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
            )}
          </button>
        ) : (
          <span
            className={cn(
              'shrink-0',
              compact ? 'h-5 w-5 max-md:h-[18px] max-md:w-[18px]' : 'h-6 w-6'
            )}
          />
        )}

        <button
          type="button"
          aria-label={`انتخاب دسته ${node.name}`}
          className={cn(
            'flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-md py-1 text-right transition-colors hover:bg-primary/10',
            compact ? 'px-1.5 max-md:gap-1 max-md:py-0.5' : 'px-2 py-1.5',
            isSelected
              ? 'bg-emerald-500/15 [&_.node-name]:text-emerald-700 [&_.select-btn]:border-emerald-600 [&_.select-btn]:bg-emerald-500/15'
              : ''
          )}
          onClick={() => onSelect(node)}
        >
          <span
            className={cn(
              'select-btn flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-emerald-600 bg-card',
              compact ? 'h-4 w-4 max-md:h-3.5 max-md:w-3.5' : 'h-5 w-5'
            )}
          >
            {isSelected ? (
              <Check
                className={cn(
                  'text-emerald-600',
                  compact ? 'h-3 w-3 max-md:h-2.5 max-md:w-2.5' : 'h-3.5 w-3.5'
                )}
              />
            ) : null}
          </span>
          <span
            className={cn(
              'node-name truncate font-medium text-foreground',
              compact ? 'text-[12px] max-md:text-[11px]' : 'text-[13px]'
            )}
          >
            {node.name}
          </span>
        </button>
      </div>

      {isExpanded && hasChildren ? (
        <div className="space-y-px">
          {node.children.map((child) => (
            <CategoryRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedIds={expandedIds}
              selectedId={selectedId}
              onToggle={onToggle}
              onSelect={onSelect}
              compact={compact}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CategoryTree({
  categories = [],
  selectedCategoryId,
  selectedCategoryPath = [],
  onSelectCategory,
  onClear,
  variant = 'default',
}: CategoryTreeProps) {
  const compact = variant === 'compact';
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setExpandedIds(new Set());
  }, []);

  const resolvedPath = useMemo(() => {
    if (selectedCategoryPath.length > 0) return selectedCategoryPath;
    if (!selectedCategoryId) return [];
    return findPath(categories, selectedCategoryId) ?? [];
  }, [categories, selectedCategoryId, selectedCategoryPath]);
  const filteredCategories = useMemo(
    () => filterCategoryTree(categories, searchQuery),
    [categories, searchQuery]
  );
  const isSearching = searchQuery.trim().length > 0;
  const searchableExpandedIds = useMemo(
    () => collectExpandableIds(filteredCategories),
    [filteredCategories]
  );
  const activeExpandedIds = isSearching ? searchableExpandedIds : expandedIds;

  const selectedCategoryName = resolvedPath[resolvedPath.length - 1] ?? 'انتخاب نشده';

  const handleToggle = (id: string) => {
    if (isSearching) return;
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelect = (node: ClientCategory) => {
    if (selectedCategoryId === node.id) {
      onClear?.();
      return;
    }
    const path = findPath(categories, node.id) ?? [node.name];
    onSelectCategory?.(node, path);
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-primary/35 bg-card',
        compact && 'max-md:rounded-md max-md:border-primary/25'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 border-b border-primary/25 bg-primary/[0.07]',
          compact
            ? 'p-2.5 max-md:gap-1.5 max-md:p-2 md:flex-row md:items-center md:gap-3 md:p-4'
            : 'flex-col items-stretch gap-3 p-4 md:flex-row md:items-center'
        )}
      >
        <div className="relative min-w-0 flex-1">
          <Search
            className={cn(
              'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground',
              compact
                ? 'right-2.5 h-4 w-4 max-md:right-2 max-md:h-3.5 max-md:w-3.5'
                : 'right-3 h-[18px] w-[18px]'
            )}
          />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در دسته‌بندی‌ها"
            className={cn(
              'rounded-md border-primary/35 bg-background',
              compact
                ? 'h-9 pr-9 text-xs max-md:h-8 max-md:pr-8 max-md:text-[11px] md:h-[46px] md:pr-10 md:text-sm'
                : 'h-[46px] pr-10 text-sm'
            )}
          />
        </div>

        {compact ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClear}
            className="h-9 w-9 shrink-0 rounded-md border border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive max-md:h-8 max-md:w-8 md:hidden"
            aria-label="پاک کردن انتخاب دسته"
          >
            <RotateCcw className="h-4 w-4 max-md:h-3.5 max-md:w-3.5" />
          </Button>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className={cn(
            'rounded-md border border-destructive/30 bg-card text-destructive hover:bg-destructive/5 hover:text-destructive',
            compact ? 'hidden h-[46px] px-4 text-sm md:inline-flex' : 'h-[46px] px-4 text-sm'
          )}
        >
          <RotateCcw className="h-4 w-4" />
          پاک کردن
        </Button>
      </div>

      <div
        className={cn('border-b border-primary/25', compact ? 'p-2 max-md:p-1.5 md:p-3' : 'p-3')}
      >
        <div className="space-y-0.5 max-md:space-y-0">
          <p
            className={cn(
              'font-semibold text-foreground',
              compact ? 'text-xs max-md:text-[11px] md:text-sm' : 'text-sm'
            )}
          >
            {selectedCategoryName}
          </p>
          <div
            className={cn(
              'flex flex-wrap items-center gap-1 text-muted-foreground',
              compact ? 'text-[10px] max-md:text-[9px] md:text-[12px]' : 'text-[12px]'
            )}
          >
            {resolvedPath.length > 0 ? (
              resolvedPath.map((segment, index) => (
                <span
                  key={`${segment}-${resolvedPath.slice(0, index + 1).join('/')}`}
                  className={index === resolvedPath.length - 1 ? 'font-bold text-primary' : ''}
                >
                  {index > 0 ? (
                    <ChevronLeft className="mx-0.5 inline h-3 w-3 max-md:h-2.5 max-md:w-2.5" />
                  ) : null}
                  {segment}
                </span>
              ))
            ) : (
              <span>هنوز دسته‌ای انتخاب نشده است</span>
            )}
          </div>
        </div>
      </div>

      <div
        className={cn(
          'category-filter-scroll overflow-y-auto',
          compact
            ? 'max-h-[220px] p-1.5 max-md:max-h-[200px] max-md:p-1 md:max-h-[380px] md:p-3'
            : 'max-h-[320px] p-2.5 md:max-h-[380px] md:p-3'
        )}
      >
        <div className="space-y-px">
          {filteredCategories.length === 0 ? (
            <div
              className={cn(
                'rounded-md border border-dashed border-primary/35 text-muted-foreground',
                compact ? 'p-2.5 text-xs max-md:p-2 max-md:text-[11px]' : 'p-4 text-sm'
              )}
            >
              {isSearching ? 'نتیجه‌ای برای جستجوی شما پیدا نشد.' : 'دسته‌بندی فعالی یافت نشد.'}
            </div>
          ) : (
            filteredCategories.map((node) => (
              <CategoryRow
                key={node.id}
                node={node}
                depth={0}
                expandedIds={activeExpandedIds}
                selectedId={selectedCategoryId}
                onToggle={handleToggle}
                onSelect={handleSelect}
                compact={compact}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
