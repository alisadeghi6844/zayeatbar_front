'use client';

import { useDebouncedValue, useSearch, useSearchSuggestions } from '@/shared/hooks';
import { cn } from '@/shared/utils/cn';
import { Button } from '@/ui/button';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const SEARCH_HISTORY_KEY = 'search_history';
const MAX_RECENT_SEARCHES = 6;

function getRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(SEARCH_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(query: string) {
  if (typeof window === 'undefined' || !query.trim()) return;
  try {
    const recent = getRecentSearches().filter((s) => s !== query);
    const updated = [query, ...recent].slice(0, MAX_RECENT_SEARCHES);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
  } catch {}
}

function removeRecentSearch(query: string) {
  if (typeof window === 'undefined') return;
  try {
    const recent = getRecentSearches();
    const updated = recent.filter((s) => s !== query);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
  } catch {}
}

interface SearchBoxProps {
  placeholder?: string;
  className?: string;
  onFocusChange?: (isFocused: boolean) => void;
  containerClassName?: string;
  showActionButton?: boolean;
  actionButtonText?: string;
  iconSize?: number;
}

export function SearchBox({
  placeholder = 'جستجو...',
  className,
  onFocusChange,
  containerClassName,
  showActionButton = false,
  actionButtonText = 'جستجو',
  iconSize = 18,
}: SearchBoxProps) {
  const { query, setQuery, handleSubmit } = useSearch();
  const [inputValue, setInputValue] = useState(query);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const debouncedQuery = useDebouncedValue(inputValue, 1000);
  const { suggestions, isLoading } = useSearchSuggestions(debouncedQuery);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsFocused(false);
        onFocusChange?.(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onFocusChange]);

  const handleFocus = () => {
    setIsFocused(true);
    onFocusChange?.(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setIsFocused(false);
      onFocusChange?.(false);
      if (inputValue.trim()) {
        saveRecentSearch(inputValue.trim());
        setRecentSearches(getRecentSearches());
      }
      handleSubmit(e as unknown as React.FormEvent);
    }
    if (e.key === 'Escape') {
      setIsFocused(false);
      onFocusChange?.(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    setIsFocused(false);
    onFocusChange?.(false);
    saveRecentSearch(suggestion);
    setRecentSearches(getRecentSearches());
    setQuery(suggestion);
    handleSubmit(undefined, suggestion);
  };

  const handleRemoveRecent = (e: React.MouseEvent, search: string) => {
    e.stopPropagation();
    removeRecentSearch(search);
    setRecentSearches(getRecentSearches());
  };

  const handleClearInput = () => {
    setInputValue('');
    setQuery('');
    inputRef.current?.focus();
  };

  const showRecentSection =
    isFocused && inputValue.trim().length === 0 && recentSearches.length > 0;
  const showSuggestionsList = isFocused && inputValue.trim().length >= 1 && suggestions.length > 0;
  const hasSuggestions = isFocused && (inputValue.trim().length > 0 || recentSearches.length > 0);

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 bg-secondary border border-border rounded-xl px-4 h-12 w-full relative transition-all',
        isFocused && 'z-20 bg-background ring-2 ring-primary/20 border-primary',
        containerClassName
      )}
    >
      <Search
        size={iconSize}
        className={cn(
          'text-muted-foreground shrink-0 transition-colors',
          isFocused && 'text-primary'
        )}
      />
      <form id="search-box-form" onSubmit={handleSubmit} className="flex-1">
        <input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => {
            const val = e.target.value;
            setInputValue(val);
            setQuery(val);
          }}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          placeholder={placeholder}
          className={cn(
            'flex-1 border-none outline-none bg-transparent px-0 text-[17px] shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-auto py-0 placeholder:text-muted-foreground w-full',
            className
          )}
        />
      </form>
      {inputValue && (
        <button
          type="button"
          onClick={handleClearInput}
          className="p-1 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          aria-label="پاک کردن متن جستجو"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {showActionButton && (
        <Button
          type="submit"
          form="search-box-form"
          className="h-[42px] px-5 text-sm font-semibold rounded-md shrink-0 mr-1"
        >
          {actionButtonText}
        </Button>
      )}
      {hasSuggestions && (
        <div
          ref={suggestionsRef}
          className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-xl z-20 overflow-hidden min-h-[120px]"
        >
          {isLoading ? (
            <div className="min-h-[120px]" />
          ) : showSuggestionsList ? (
            <ul className="py-1">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full px-4 py-2.5 text-right text-[15px] hover:bg-secondary cursor-pointer transition-colors flex items-center gap-3 group"
                  >
                    <Search className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    <span className="flex-1 text-right">{suggestion}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : showRecentSection ? (
            <div>
              <div className="px-4 py-3 text-[13px] font-bold text-muted-foreground border-b border-border/50 bg-secondary/30">
                جستجوهای اخیر
              </div>
              <ul className="py-1">
                {recentSearches.map((search) => (
                  <li key={search} className="group/item relative">
                    <button
                      type="button"
                      className="w-full px-4 py-2.5 text-right text-[15px] hover:bg-secondary cursor-pointer transition-colors flex items-center gap-3"
                      onClick={() => handleSuggestionClick(search)}
                    >
                      <Search className="h-4 w-4 text-muted-foreground group-hover/item:text-primary transition-colors shrink-0" />
                      <span className="flex-1 text-right">{search}</span>
                      <div className="w-7 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleRemoveRecent(e, search)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-background text-muted-foreground hover:text-destructive transition-all opacity-0 group-hover/item:opacity-100"
                      aria-label={`حذف ${search} از جستجوهای اخیر`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-4 text-[15px] text-muted-foreground text-center flex items-center justify-center min-h-[120px]">
              عبارتی را برای جستجو وارد کنید...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
