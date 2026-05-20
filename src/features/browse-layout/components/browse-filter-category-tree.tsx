'use client';

import {
  BrowseFakeCheckbox,
  BrowseTreeIcons,
} from '@/features/browse-layout/components/browse-filter-controls';
import type { ClientCategory } from '@/types';
import { Input } from '@/ui/input';
import { cn } from '@/utils';
import { ChevronDown, ChevronLeft, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

function findAncestorIds(nodes: ClientCategory[], targetId: string): string[] {
  const walk = (items: ClientCategory[], chain: string[]): string[] | null => {
    for (const item of items) {
      if (item.id === targetId) return chain;
      if (item.children?.length) {
        const found = walk(item.children, [...chain, item.id]);
        if (found) return found;
      }
    }
    return null;
  };
  return walk(nodes, []) ?? [];
}

function filterCategoryTree(nodes: ClientCategory[], query: string): ClientCategory[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return nodes;

  return nodes.reduce<ClientCategory[]>((acc, node) => {
    const children = node.children ? filterCategoryTree(node.children, normalizedQuery) : [];
    const isMatched = node.name.toLowerCase().includes(normalizedQuery);

    if (isMatched || children.length > 0) {
      acc.push({ ...node, children });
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

function CategoryFilterRow({
  node,
  depth,
  expandedIds,
  selectedCategoryId,
  onToggleExpand,
  onToggleSelect,
  compact,
}: {
  node: ClientCategory;
  depth: number;
  expandedIds: Set<string>;
  selectedCategoryId?: string;
  onToggleExpand: (id: string) => void;
  onToggleSelect: (node: ClientCategory) => void;
  compact?: boolean;
}) {
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedCategoryId === node.id;
  const indentPx = compact ? depth * 10 : depth * 14;

  return (
    <div className="select-none">
      <div
        className={cn(
          'flex cursor-pointer items-center rounded-md',
          compact ? 'min-h-6 gap-0.5 py-1' : 'min-h-8 gap-1 py-1.5'
        )}
        style={{ paddingInlineStart: indentPx }}
        role="treeitem"
        aria-expanded={hasChildren ? isExpanded : undefined}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggleExpand(node.id)}
            className={cn(
              'flex shrink-0 cursor-pointer items-center justify-center rounded border border-border bg-muted/60 text-foreground/90 transition-colors',
              'hover:bg-muted hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              compact ? 'h-6 w-6 border-border/90' : 'h-8 w-8 border-border bg-muted/70'
            )}
            aria-label={isExpanded ? 'بستن زیردسته‌ها' : 'باز کردن زیردسته‌ها'}
          >
            {compact ? (
              isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
              )
            ) : isExpanded ? (
              BrowseTreeIcons.expand
            ) : (
              BrowseTreeIcons.collapsed
            )}
          </button>
        ) : (
          <span className={cn('shrink-0', compact ? 'h-6 w-6' : 'h-8 w-8')} aria-hidden />
        )}

        <button
          type="button"
          onClick={() => onToggleSelect(node)}
          className={cn(
            'flex min-w-0 flex-1 cursor-pointer items-center rounded-md text-right transition-colors',
            compact
              ? 'gap-1 px-1.5 py-1 text-[13px] font-medium'
              : 'gap-1.5 px-2 py-1 text-[14px] font-medium',
            'hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isSelected && 'bg-primary/10'
          )}
          aria-label={isSelected ? `لغو انتخاب ${node.name}` : `انتخاب دسته ${node.name}`}
        >
          <BrowseFakeCheckbox checked={isSelected} size={compact ? 'sm' : 'default'} />
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              isSelected ? 'font-bold text-primary' : 'text-foreground',
              compact && !isSelected && 'text-muted-foreground'
            )}
          >
            {node.name}
          </span>
        </button>
      </div>

      {hasChildren && isExpanded ? (
        <div className="space-y-0">
          {node.children.map((child) => (
            <CategoryFilterRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedIds={expandedIds}
              selectedCategoryId={selectedCategoryId}
              onToggleExpand={onToggleExpand}
              onToggleSelect={onToggleSelect}
              compact={compact}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export type BrowseFilterCategoryTreeProps = {
  categories: ClientCategory[];
  selectedCategoryId?: string;
  onSelectCategory: (category: ClientCategory) => void;
  onClearCategory?: () => void;
  className?: string;
  /** ردیف‌های ظریف‌تر برای فیلتر کاتالوگ آگهی‌ها */
  compact?: boolean;
  /** لیست دسته کل ارتفاع والد را پر می‌کند (مثلاً داخل مودال موبایل). */
  fillHeight?: boolean;
};

/** درخت دستهٔ فشرده برای سایدبار فیلتر: آیکن باز/بسته، چک باکس دکوراتیو، عنوان. */
export function BrowseFilterCategoryTree({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onClearCategory,
  className,
  compact = false,
  fillHeight = false,
}: BrowseFilterCategoryTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = (() => {
    if (!searchQuery.trim()) return categories;
    return filterCategoryTree(categories, searchQuery);
  })();

  const isSearching = searchQuery.trim().length > 0;
  const searchableExpandedIds = (() => collectExpandableIds(filteredCategories))();
  const activeExpandedIds = isSearching ? searchableExpandedIds : expandedIds;

  const handleToggleExpand = (id: string) => {
    if (isSearching) return;
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    if (!selectedCategoryId || categories.length === 0) return;
    const anc = findAncestorIds(categories, selectedCategoryId);
    if (anc.length === 0) return;
    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const id of anc) next.add(id);
      return next;
    });
  }, [categories, selectedCategoryId]);

  const handleToggleSelect = (node: ClientCategory) => {
    if (selectedCategoryId === node.id) {
      onClearCategory?.();
      return;
    }
    onSelectCategory(node);
  };

  return (
    <div className={cn('space-y-0', fillHeight && 'flex h-full min-h-0 flex-col', className)}>
      <div className={cn('space-y-2', fillHeight && 'flex min-h-0 flex-1 flex-col')}>
        <div className="relative">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در دسته‌بندی‌ها"
            className="h-10 rounded-md border-border bg-background pr-12 pl-3 text-right text-[13px] placeholder:text-right md:h-9"
          />
        </div>

        <div
          className={cn(
            'category-filter-scroll min-h-0 overflow-y-auto',
            // سقف ارتفاع برای اینکه لیست زیاد، خودش اسکرول بخورد.
            fillHeight
              ? 'max-h-none flex-1 overscroll-y-contain [-webkit-overflow-scrolling:touch]'
              : compact
                ? 'max-h-[min(300px,52dvh)]'
                : 'max-h-[300px]',
            'py-0'
          )}
        >
          <div className="space-y-0 py-0" role="tree" aria-label="دسته‌بندی‌ها">
            {filteredCategories.length === 0 ? (
              <p
                className={cn(
                  'px-1 py-2 text-center text-muted-foreground',
                  compact ? 'text-[12px]' : 'text-[13px]'
                )}
              >
                {isSearching ? 'نتیجه‌ای برای جستجوی شما پیدا نشد.' : 'دسته‌ای موجود نیست.'}
              </p>
            ) : (
              filteredCategories.map((node) => (
                <CategoryFilterRow
                  key={node.id}
                  node={node}
                  depth={0}
                  expandedIds={activeExpandedIds}
                  selectedCategoryId={selectedCategoryId}
                  onToggleExpand={handleToggleExpand}
                  onToggleSelect={handleToggleSelect}
                  compact={compact}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {selectedCategoryId && onClearCategory ? (
        <button
          type="button"
          onClick={onClearCategory}
          className={cn(
            'w-full cursor-pointer rounded-md text-center font-semibold text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            compact ? 'py-1.5 text-[11px]' : 'py-2 text-[12px]'
          )}
        >
          حذف فیلتر دسته
        </button>
      ) : null}
    </div>
  );
}

const SKELETON_INDENTS_PX = [0, 0, 14, 14, 28, 14, 0, 14] as const;
const SKELETON_TEXT_WIDTHS = [
  'w-[72%]',
  'w-[55%]',
  'w-[64%]',
  'w-[48%]',
  'w-[80%]',
  'w-[58%]',
  'w-[66%]',
  'w-[52%]',
] as const;

const SKELETON_ROW_KEYS = [
  'browse-filter-cat-sk-0',
  'browse-filter-cat-sk-1',
  'browse-filter-cat-sk-2',
  'browse-filter-cat-sk-3',
  'browse-filter-cat-sk-4',
  'browse-filter-cat-sk-5',
  'browse-filter-cat-sk-6',
  'browse-filter-cat-sk-7',
  'browse-filter-cat-sk-8',
  'browse-filter-cat-sk-9',
  'browse-filter-cat-sk-10',
  'browse-filter-cat-sk-11',
  'browse-filter-cat-sk-12',
  'browse-filter-cat-sk-13',
  'browse-filter-cat-sk-14',
  'browse-filter-cat-sk-15',
] as const;

/** اسکلتون ردیف‌های درخت هماهنگ با `BrowseFilterCategoryTree`. */
export function BrowseFilterCategoryTreeSkeleton({
  rows = 8,
  compact = false,
  fillHeight = false,
}: {
  rows?: number;
  compact?: boolean;
  fillHeight?: boolean;
}) {
  const count = Math.min(Math.max(rows, 1), SKELETON_ROW_KEYS.length);
  const indents = compact ? ([0, 0, 10, 10, 20, 10, 0, 10] as const) : SKELETON_INDENTS_PX;
  return (
    <div
      className={cn('space-y-2 py-0', fillHeight && 'flex h-full min-h-0 flex-col')}
      aria-hidden="true"
    >
      <div className="relative shrink-0">
        <div className="h-9 w-full rounded-md bg-muted/80" />
      </div>
      <div
        className={cn(
          'category-filter-scroll overflow-y-auto py-0',
          fillHeight
            ? 'max-h-none min-h-0 flex-1 overscroll-y-contain [-webkit-overflow-scrolling:touch]'
            : compact
              ? 'max-h-[min(300px,52dvh)]'
              : 'max-h-[300px]'
        )}
      >
        <div className="space-y-0 py-0">
          {SKELETON_ROW_KEYS.slice(0, count).map((rowKey, i) => {
            const indent = indents[i % indents.length];
            const w = SKELETON_TEXT_WIDTHS[i % SKELETON_TEXT_WIDTHS.length];
            return (
              <div
                key={rowKey}
                className={cn(
                  'flex items-center gap-1',
                  compact ? 'min-h-6 py-2' : 'min-h-8 py-2.5'
                )}
                style={{ paddingInlineStart: indent }}
              >
                <div
                  className={cn(
                    'shrink-0 animate-pulse rounded-md bg-muted/90',
                    compact ? 'h-5 w-5' : 'h-7 w-7'
                  )}
                />
                <div
                  className={cn(
                    'shrink-0 animate-pulse rounded-[5px] bg-muted/90',
                    compact ? 'h-2.5 w-2.5' : 'h-4 w-4'
                  )}
                />
                <div
                  className={cn(
                    'min-w-0 flex-1 animate-pulse rounded bg-muted/90',
                    compact ? 'h-[13px]' : 'h-[15px]',
                    w
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
