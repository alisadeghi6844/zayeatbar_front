import type { ClientCategory } from '@/types';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Check, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type CategoryTreeProps = {
  categories?: ClientCategory[];
  selectedCategoryId?: string;
  selectedCategoryPath?: string[];
  onSelectCategory?: (category: ClientCategory, path: string[]) => void;
  onClear?: () => void;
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
}: {
  node: ClientCategory;
  depth: number;
  expandedIds: Set<string>;
  selectedId?: string;
  onToggle: (id: string) => void;
  onSelect: (node: ClientCategory) => void;
}) {
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <div className="space-y-px">
      <div
        className="flex min-h-[38px] items-center justify-between gap-1.5 rounded-md px-2"
        style={{ paddingRight: depth * 14 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggle(node.id)}
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-secondary text-muted-foreground"
            aria-label={isExpanded ? 'بستن شاخه' : 'باز کردن شاخه'}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        ) : (
          <span className="h-6 w-6 shrink-0" />
        )}

        <button
          type="button"
          aria-label={`انتخاب دسته ${node.name}`}
          className={`flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-right transition-colors hover:bg-primary/10 ${
            isSelected
              ? 'bg-emerald-500/15 [&_.node-name]:text-emerald-700 [&_.select-btn]:border-emerald-600 [&_.select-btn]:bg-emerald-500/15'
              : ''
          }`}
          onClick={() => onSelect(node)}
        >
          <span className="select-btn flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-emerald-600 bg-card">
            {isSelected ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : null}
          </span>
          <span className="node-name truncate text-[13px] font-medium text-foreground">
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
}: CategoryTreeProps) {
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
    <div className="overflow-hidden rounded-lg border border-primary/35 bg-card">
      <div className="flex flex-col items-stretch gap-3 border-b border-primary/25 bg-primary/[0.07] p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در دسته‌بندی‌ها"
            className="h-[46px] rounded-md border-primary/35 bg-background pr-10 text-sm"
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className="h-[46px] rounded-md border border-destructive/30 bg-card px-4 text-sm text-destructive hover:bg-destructive/5 hover:text-destructive"
        >
          <RotateCcw className="h-4 w-4" />
          پاک کردن
        </Button>
      </div>

      <div className="border-b border-primary/25 p-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{selectedCategoryName}</p>
          <div className="flex flex-wrap items-center gap-1 text-[12px] text-muted-foreground">
            {resolvedPath.length > 0 ? (
              resolvedPath.map((segment, index) => (
                <span
                  key={`${segment}-${resolvedPath.slice(0, index + 1).join('/')}`}
                  className={index === resolvedPath.length - 1 ? 'font-bold text-primary' : ''}
                >
                  {index > 0 ? <ChevronLeft className="mx-1 inline h-3.5 w-3.5" /> : null}
                  {segment}
                </span>
              ))
            ) : (
              <span>هنوز دسته‌ای انتخاب نشده است</span>
            )}
          </div>
        </div>
      </div>

      <div className="category-filter-scroll max-h-[320px] overflow-y-auto p-2.5 md:max-h-[380px] md:p-3">
        <div className="space-y-px">
          {filteredCategories.length === 0 ? (
            <div className="rounded-md border border-dashed border-primary/35 p-4 text-sm text-muted-foreground">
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
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
