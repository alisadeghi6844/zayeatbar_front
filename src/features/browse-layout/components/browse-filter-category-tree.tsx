'use client';

import {
  BrowseFakeCheckbox,
  BrowseTreeIcons,
} from '@/features/browse-layout/components/browse-filter-controls';
import type { ClientCategory } from '@/types';
import { cn } from '@/utils';
import { ChevronDown, ChevronLeft } from 'lucide-react';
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
              'flex shrink-0 cursor-pointer items-center justify-center rounded border border-border/70 bg-muted/40 text-muted-foreground transition-colors',
              'hover:bg-muted hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              compact ? 'h-5 w-5 border-border/60' : 'h-7 w-7 border-border/80 bg-muted/50'
            )}
            aria-label={isExpanded ? 'بستن زیردسته‌ها' : 'باز کردن زیردسته‌ها'}
          >
            {compact ? (
              isExpanded ? (
                <ChevronDown className="h-2.5 w-2.5 shrink-0" aria-hidden />
              ) : (
                <ChevronLeft className="h-2.5 w-2.5 shrink-0" aria-hidden />
              )
            ) : isExpanded ? (
              BrowseTreeIcons.expand
            ) : (
              BrowseTreeIcons.collapsed
            )}
          </button>
        ) : (
          <span className={cn('shrink-0', compact ? 'h-5 w-5' : 'h-7 w-7')} aria-hidden />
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
};

/** درخت دستهٔ فشرده برای سایدبار فیلتر: آیکن باز/بسته، چک باکس دکوراتیو، عنوان. */
export function BrowseFilterCategoryTree({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onClearCategory,
  className,
  compact = false,
}: BrowseFilterCategoryTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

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

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelect = (node: ClientCategory) => {
    if (selectedCategoryId === node.id) {
      onClearCategory?.();
      return;
    }
    onSelectCategory(node);
  };

  return (
    <div className={cn('space-y-0', className)}>
      <div className="space-y-0 py-0" role="tree" aria-label="دسته‌بندی‌ها">
        {categories.length === 0 ? (
          <p
            className={cn(
              'px-1 py-2 text-center text-muted-foreground',
              compact ? 'text-[12px]' : 'text-[13px]'
            )}
          >
            دسته‌ای موجود نیست.
          </p>
        ) : (
          categories.map((node) => (
            <CategoryFilterRow
              key={node.id}
              node={node}
              depth={0}
              expandedIds={expandedIds}
              selectedCategoryId={selectedCategoryId}
              onToggleExpand={handleToggleExpand}
              onToggleSelect={handleToggleSelect}
              compact={compact}
            />
          ))
        )}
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
}: {
  rows?: number;
  compact?: boolean;
}) {
  const count = Math.min(Math.max(rows, 1), SKELETON_ROW_KEYS.length);
  const indents = compact ? ([0, 0, 10, 10, 20, 10, 0, 10] as const) : SKELETON_INDENTS_PX;
  return (
    <div className="space-y-0 py-0" aria-hidden="true">
      {SKELETON_ROW_KEYS.slice(0, count).map((rowKey, i) => {
        const indent = indents[i % indents.length];
        const w = SKELETON_TEXT_WIDTHS[i % SKELETON_TEXT_WIDTHS.length];
        return (
          <div
            key={rowKey}
            className={cn('flex items-center gap-1', compact ? 'min-h-6 py-2' : 'min-h-8 py-2.5')}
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
  );
}
