'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Search, Sparkles, Zap, X, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { Note, SearchMode } from '@/types';
import { notesService } from '@/services/notesService';
import { getErrorMessage } from '@/lib/utils';
import NoteCard from '@/components/notes/NoteCard';
import EmptyState from '@/components/ui/EmptyState';
import { NoteGridSkeleton } from '@/components/ui/Loading';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('basic');
  const [results, setResults] = useState<Note[]>([]);
  const [resultMode, setResultMode] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchTime, setSearchTime] = useState<number | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ─── Search Function ────────────────────────────────────────────────────────
  const performSearch = useCallback(async (q: string, searchMode: SearchMode) => {
    if (!q.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    const startTime = Date.now();

    try {
      const data = await notesService.searchNotes(q.trim(), searchMode, 30);
      setResults(data.notes);
      setResultMode(data.mode);
      setHasSearched(true);
      setSearchTime(Date.now() - startTime);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ─── Debounced Search ───────────────────────────────────────────────────────
  const handleQueryChange = (value: string) => {
    setQuery(value);
    clearTimeout(debounceTimer.current);

    if (!value.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    // Shorter debounce for basic, longer for AI (API costs)
    const delay = mode === 'ai' ? 800 : 400;
    debounceTimer.current = setTimeout(() => {
      performSearch(value, mode);
    }, delay);
  };

  const handleModeChange = (newMode: SearchMode) => {
    setMode(newMode);
    if (query.trim()) {
      clearTimeout(debounceTimer.current);
      performSearch(query, newMode);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setSearchTime(null);
    inputRef.current?.focus();
  };

  const handleNoteDelete = (id: string) => {
    setResults((prev) => prev.filter((n) => n._id !== id));
  };

  const handleNoteUpdate = (updated: Note) => {
    setResults((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  const modeLabel: Record<string, string> = {
    'basic': 'Text Search',
    'ai': 'AI Ranked',
    'basic-regex': 'Regex Search',
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">

      {/* ── Search Header ─────────────────────────────────────────────────── */}
      <div className="mb-8">
        <h2 className="font-display text-2xl font-semibold text-ink-900 dark:text-ink-50 mb-1">
          Smart Search
        </h2>
        <p className="text-sm text-ink-500 dark:text-ink-400">
          Find notes with text search or AI-powered relevance ranking
        </p>
      </div>

      {/* ── Mode Toggle ───────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => handleModeChange('basic')}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
            mode === 'basic'
              ? 'bg-ink-900 dark:bg-ink-100 text-white dark:text-ink-900'
              : 'bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-800'
          )}
        >
          <Zap size={14} />
          Basic Search
        </button>
        <button
          onClick={() => handleModeChange('ai')}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
            mode === 'ai'
              ? 'bg-accent-500 text-white'
              : 'bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-ink-600 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-ink-800'
          )}
        >
          <Sparkles size={14} />
          AI Search
        </button>

        {/* Mode hint */}
        <div className="ml-2 relative group">
          <Info size={15} className="text-ink-400 cursor-help" />
          <div className="absolute left-0 top-6 z-10 w-64 p-3 bg-ink-900 dark:bg-ink-100 text-white dark:text-ink-900 text-xs rounded-lg shadow-modal opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <strong>Basic:</strong> Fast MongoDB text search with weighted scoring.<br /><br />
            <strong>AI:</strong> Groq ranks results by semantic relevance to your query — slower but smarter.
          </div>
        </div>
      </div>

      {/* ── Search Input ──────────────────────────────────────────────────── */}
      <div className="relative mb-6">
        <div className="absolute left-4 top-1/2 -translate-y-1/2">
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-ink-300 border-t-accent-500 rounded-full animate-spin block" />
          ) : (
            <Search size={18} className="text-ink-400" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          className="w-full pl-12 pr-12 py-4 text-base rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-100 placeholder:text-ink-400 dark:placeholder:text-ink-600 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-transparent transition-all duration-150 shadow-card"
          placeholder={
            mode === 'ai'
              ? 'Ask anything — "notes about machine learning"…'
              : 'Search by title, content, or tags…'
          }
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
        />

        {query && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 dark:hover:text-ink-300 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── AI Mode Banner ────────────────────────────────────────────────── */}
      {mode === 'ai' && !isLoading && (
        <div className="flex items-start gap-2.5 p-3.5 mb-4 rounded-lg bg-accent-50 dark:bg-accent-950/30 border border-accent-200 dark:border-accent-900/50 text-sm text-accent-700 dark:text-accent-400">
          <Sparkles size={15} className="flex-shrink-0 mt-0.5" />
          <span>
            AI search uses Groq to rank your notes by relevance.
            It may take 2–4 seconds. Try natural language queries!
          </span>
        </div>
      )}

      {/* ── Search Results ────────────────────────────────────────────────── */}
      {isLoading && query && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            {mode === 'ai' ? (
              <div className="flex items-center gap-2 text-sm text-accent-600 dark:text-accent-400">
                <Sparkles size={14} className="animate-pulse-soft" />
                AI is ranking results…
              </div>
            ) : (
              <div className="text-sm text-ink-500">Searching…</div>
            )}
          </div>
          <NoteGridSkeleton count={6} />
        </div>
      )}

      {!isLoading && hasSearched && (
        <>
          {/* Result count & mode */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-ink-600 dark:text-ink-400">
              <span className="font-semibold text-ink-900 dark:text-ink-100">
                {results.length}
              </span>{' '}
              {results.length === 1 ? 'result' : 'results'}
              {query && (
                <span className="text-ink-400"> for &ldquo;{query}&rdquo;</span>
              )}
            </p>

            {resultMode && (
              <span className={clsx(
                'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full',
                resultMode === 'ai'
                  ? 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-400'
                  : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-400'
              )}>
                {resultMode === 'ai' && <Sparkles size={10} />}
                {modeLabel[resultMode] || resultMode}
                {searchTime && (
                  <span className="opacity-60 ml-1">{searchTime}ms</span>
                )}
              </span>
            )}
          </div>

          {/* Results grid or empty */}
          {results.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No results found"
              description={
                mode === 'ai'
                  ? 'Try rephrasing your query or switch to basic search.'
                  : 'Try different keywords, or use AI Search for smarter matching.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
              {results.map((note, i) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onDelete={handleNoteDelete}
                  onUpdate={handleNoteUpdate}
                  style={{ animationDelay: `${i * 50}ms` }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Empty (no query yet) ──────────────────────────────────────────── */}
      {!query && !hasSearched && (
        <div className="py-16 text-center animate-fade-in">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center">
            <Search size={32} className="text-ink-300 dark:text-ink-600" />
          </div>
          <p className="text-ink-500 dark:text-ink-400 text-base mb-2">
            Start typing to search your notes
          </p>
          <p className="text-ink-400 dark:text-ink-600 text-sm">
            {mode === 'ai'
              ? 'AI mode understands natural language and semantic meaning'
              : 'Basic mode searches across titles, content, tags, and categories'}
          </p>

          {/* Search tips */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto text-left">
            {[
              { tip: '"machine learning"', desc: 'Exact phrase' },
              { tip: 'ideas OR projects', desc: 'Multiple keywords' },
              { tip: 'notes about AI trends', desc: 'Natural language (AI mode)' },
            ].map(({ tip, desc }) => (
              <button
                key={tip}
                onClick={() => {
                  setQuery(tip);
                  performSearch(tip, mode);
                }}
                className="p-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-accent-300 dark:hover:border-accent-700 hover:bg-accent-50 dark:hover:bg-accent-950/20 transition-colors text-left group"
              >
                <p className="text-xs font-mono text-accent-600 dark:text-accent-400 group-hover:text-accent-700 dark:group-hover:text-accent-300">
                  {tip}
                </p>
                <p className="text-xs text-ink-500 dark:text-ink-500 mt-1">{desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
