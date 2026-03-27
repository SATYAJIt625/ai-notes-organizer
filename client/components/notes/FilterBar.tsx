'use client';

import { useState } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { SortOption, SortOrder } from '@/types';

interface FilterBarProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  sortBy: SortOption;
  sortOrder: SortOrder;
  onSortChange: (by: SortOption, order: SortOrder) => void;
  totalNotes: number;
}

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: 'Last Updated', value: 'updatedAt' },
  { label: 'Created', value: 'createdAt' },
  { label: 'Title', value: 'title' },
];

export default function FilterBar({
  categories,
  selectedCategory,
  onCategoryChange,
  sortBy,
  sortOrder,
  onSortChange,
  totalNotes,
}: FilterBarProps) {
  const [showSortMenu, setShowSortMenu] = useState(false);

  const currentSort = SORT_OPTIONS.find((s) => s.value === sortBy);

  const handleSortSelect = (value: SortOption) => {
    if (value === sortBy) {
      // Toggle order
      onSortChange(sortBy, sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      onSortChange(value, 'desc');
    }
    setShowSortMenu(false);
  };

  return (
    <div className="flex items-center gap-3 mb-5 flex-wrap">
      {/* Category Pills */}
      <div className="flex items-center gap-1.5 flex-wrap flex-1">
        <button
          onClick={() => onCategoryChange('')}
          className={clsx(
            'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150',
            !selectedCategory
              ? 'bg-ink-900 dark:bg-ink-100 text-white dark:text-ink-900'
              : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400 hover:bg-ink-200 dark:hover:bg-ink-700'
          )}
        >
          All
          <span className="ml-1.5 opacity-60">{totalNotes}</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat === selectedCategory ? '' : cat)}
            className={clsx(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150',
              selectedCategory === cat
                ? 'bg-accent-500 text-white'
                : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400 hover:bg-ink-200 dark:hover:bg-ink-700'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Sort Dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowSortMenu((o) => !o)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-medium text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
        >
          <SlidersHorizontal size={13} />
          {currentSort?.label}
          {sortOrder === 'asc' ? ' ↑' : ' ↓'}
          <ChevronDown size={12} />
        </button>

        {showSortMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowSortMenu(false)}
            />
            <div className="absolute right-0 top-full mt-1.5 z-20 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl shadow-modal overflow-hidden min-w-[160px] animate-scale-in">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleSortSelect(opt.value)}
                  className={clsx(
                    'w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between',
                    sortBy === opt.value
                      ? 'bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-ink-100 font-medium'
                      : 'text-ink-600 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-800'
                  )}
                >
                  {opt.label}
                  {sortBy === opt.value && (
                    <span className="text-xs text-ink-400">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
