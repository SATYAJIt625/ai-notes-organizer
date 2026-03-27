'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { Note, SortOption, SortOrder } from '@/types';
import { notesService } from '@/services/notesService';
import NoteCard from '@/components/notes/NoteCard';
import StatsBar from '@/components/notes/StatsBar';
import FilterBar from '@/components/notes/FilterBar';
import EmptyState from '@/components/ui/EmptyState';
import { NoteGridSkeleton } from '@/components/ui/Loading';

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const filterParam = searchParams.get('filter');

  const [notes, setNotes] = useState<Note[]>([]);
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updatedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const isPinnedFilter = filterParam === 'pinned';

  // ─── Load Notes ────────────────────────────────────────────────────────────
  const loadNotes = useCallback(async (reset = true) => {
    if (reset) setIsLoading(true);
    else setLoadingMore(true);

    try {
      const currentPage = reset ? 1 : page;
      const result = await notesService.getNotes({
        category: selectedCategory || undefined,
        page: currentPage,
        limit: 18,
        sortBy,
        order: sortOrder,
        pinned: isPinnedFilter ? true : undefined,
      });

      if (reset) {
        setNotes(result.notes);
        setPage(1);
      } else {
        setNotes((prev) => [...prev, ...result.notes]);
      }
      setTotalPages(result.pagination.totalPages);
    } catch {
      toast.error('Failed to load notes');
    } finally {
      setIsLoading(false);
      setLoadingMore(false);
    }
  }, [selectedCategory, sortBy, sortOrder, isPinnedFilter, page]);

  // Load all notes for stats (unfiltered)
  const loadAllNotes = useCallback(async () => {
    try {
      const result = await notesService.getNotes({ limit: 200 });
      setAllNotes(result.notes);
    } catch { /* silently fail */ }
  }, []);

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const cats = await notesService.getCategories();
      setCategories(cats);
    } catch { /* silently fail */ }
  }, []);

  useEffect(() => {
    loadNotes(true);
  }, [selectedCategory, sortBy, sortOrder, isPinnedFilter]);

  useEffect(() => {
    loadAllNotes();
    loadCategories();
  }, []);

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleNoteDelete = (id: string) => {
    setNotes((prev) => prev.filter((n) => n._id !== id));
    setAllNotes((prev) => prev.filter((n) => n._id !== id));
  };

  const handleNoteUpdate = (updated: Note) => {
    setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
    setAllNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
  };

  const handleSortChange = (by: SortOption, order: SortOrder) => {
    setSortBy(by);
    setSortOrder(order);
  };

  const handleLoadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setPage(nextPage);
    setLoadingMore(true);
    try {
      const result = await notesService.getNotes({
        category: selectedCategory || undefined,
        page: nextPage,
        limit: 18,
        sortBy,
        order: sortOrder,
        pinned: isPinnedFilter ? true : undefined,
      });
      setNotes((prev) => [...prev, ...result.notes]);
    } catch {
      toast.error('Failed to load more notes');
    } finally {
      setLoadingMore(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  // Separate pinned from rest for display
  const pinnedNotes = notes.filter((n) => n.isPinned);
  const unpinnedNotes = notes.filter((n) => !n.isPinned);

  return (
    <div className="animate-fade-in">
      {/* Stats Bar */}
      {!isLoading && allNotes.length > 0 && (
        <StatsBar notes={allNotes} />
      )}

      {/* Filter Bar */}
      {!isLoading && (
        <FilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          totalNotes={allNotes.length}
        />
      )}

      {/* Loading State */}
      {isLoading && <NoteGridSkeleton count={9} />}

      {/* Empty State */}
      {!isLoading && notes.length === 0 && (
        <EmptyState
          icon={FileText}
          title={
            selectedCategory
              ? `No notes in "${selectedCategory}"`
              : isPinnedFilter
              ? 'No pinned notes'
              : 'Your notebook is empty'
          }
          description={
            selectedCategory
              ? 'Try a different category or clear the filter.'
              : isPinnedFilter
              ? 'Pin important notes so they appear here.'
              : 'Create your first note and let AI organize it for you.'
          }
          action={
            !selectedCategory && !isPinnedFilter
              ? { label: '+ Create Your First Note', href: '/dashboard/notes/new' }
              : undefined
          }
        />
      )}

      {/* Pinned Section */}
      {!isLoading && pinnedNotes.length > 0 && !isPinnedFilter && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-ink-500 dark:text-ink-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span className="text-accent-500">📌</span> Pinned
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {pinnedNotes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onDelete={handleNoteDelete}
                onUpdate={handleNoteUpdate}
              />
            ))}
          </div>
        </section>
      )}

      {/* All Notes Grid */}
      {!isLoading && unpinnedNotes.length > 0 && (
        <section>
          {pinnedNotes.length > 0 && !isPinnedFilter && (
            <h2 className="text-xs font-semibold text-ink-500 dark:text-ink-500 uppercase tracking-widest mb-3">
              All Notes
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {unpinnedNotes.map((note, i) => (
              <NoteCard
                key={note._id}
                note={note}
                onDelete={handleNoteDelete}
                onUpdate={handleNoteUpdate}
                style={{ animationDelay: `${(i % 9) * 60}ms` }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Pinned filter grid (all pinned, no sections) */}
      {!isLoading && isPinnedFilter && pinnedNotes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {pinnedNotes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onDelete={handleNoteDelete}
              onUpdate={handleNoteUpdate}
            />
          ))}
        </div>
      )}

      {/* Load More */}
      {!isLoading && page < totalPages && (
        <div className="flex justify-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="btn-secondary"
          >
            {loadingMore ? (
              <>
                <span className="w-4 h-4 border-2 border-ink-400 border-t-transparent rounded-full animate-spin" />
                Loading…
              </>
            ) : (
              'Load more notes'
            )}
          </button>
        </div>
      )}

      {/* Floating New Note button (mobile) */}
      <a
        href="/dashboard/notes/new"
        className="fixed bottom-6 right-6 sm:hidden w-14 h-14 bg-accent-500 hover:bg-accent-600 text-white rounded-full shadow-modal flex items-center justify-center transition-all duration-150 active:scale-95 z-20"
        aria-label="New Note"
      >
        <Plus size={22} />
      </a>
    </div>
  );
}
