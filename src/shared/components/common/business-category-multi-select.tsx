'use client';

import { useListingCategories } from '@/shared/hooks/queries';
import { AppSelect, type SelectOption } from '@/shared/ui/select';
import { useMemo } from 'react';

interface BusinessCategoryMultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
  /** برچسب آیتم‌های انتخاب‌شده از پاسخ `/me` وقتی هنوز در لیست والد دسته‌ها نیامده‌اند */
  selectionHints?: Record<string, string>;
  disabled?: boolean;
  placeholder?: string;
  errorMessage?: string;
}

export function BusinessCategoryMultiSelect({
  value,
  onChange,
  selectionHints,
  disabled,
  placeholder = 'دسته‌بندی‌های کسب‌وکار را انتخاب کنید',
  errorMessage,
}: BusinessCategoryMultiSelectProps) {
  const { data: categories, isLoading } = useListingCategories();

  const parentCategoryOptions = useMemo(() => {
    if (!categories) return [];
    return categories
      .filter((category) => !category.parentId) // Only parent categories
      .map(
        (category) =>
          ({
            label: category.name,
            value: category.id,
          }) satisfies SelectOption<string>
      );
  }, [categories]);

  /** هر id انتخاب‌شده باید در options باشد تا ری‌کت‌سلکت عنوان درست نشان دهد */
  const mergedOptions = useMemo(() => {
    const primary = parentCategoryOptions;
    const inPrimary = new Set(primary.map((o) => o.value));
    const extras: SelectOption<string>[] = value
      .filter((id) => !inPrimary.has(id))
      .map((id) => ({
        value: id,
        label: selectionHints?.[id] || id,
      }));
    return [...primary, ...extras];
  }, [parentCategoryOptions, selectionHints, value]);

  const selectedOptions = useMemo(() => {
    return mergedOptions.filter((option) =>
      value.includes(option.value)
    ) satisfies SelectOption<string>[];
  }, [mergedOptions, value]);

  const handleSelectionChange = (selected: SelectOption<string>[]) => {
    onChange(selected.map((option) => option.value));
  };

  return (
    <AppSelect
      options={mergedOptions}
      value={selectedOptions}
      onChange={handleSelectionChange}
      isMulti={true}
      isLoading={isLoading}
      isDisabled={disabled}
      placeholder={placeholder}
      errorMessage={errorMessage}
    />
  );
}
