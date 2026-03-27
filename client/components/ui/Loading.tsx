import clsx from 'clsx';

// ── Spinner ────────────────────────────────────────────────────────────────────
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div
      className={clsx(
        sizes[size],
        'border-2 border-ink-200 dark:border-ink-700 border-t-accent-500 rounded-full animate-spin',
        className
      )}
    />
  );
}

// ── Full-page Loading ──────────────────────────────────────────────────────────
export function PageLoader({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3 animate-fade-in">
      <Spinner size="lg" />
      <p className="text-sm text-ink-500 dark:text-ink-400">{message}</p>
    </div>
  );
}

// ── Note Card Skeleton ─────────────────────────────────────────────────────────
export function NoteCardSkeleton() {
  return (
    <div className="card p-5 space-y-3 overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-ink-100 dark:bg-ink-800 rounded-md w-3/4 animate-pulse" />
          <div className="h-4 bg-ink-100 dark:bg-ink-800 rounded-md w-1/2 animate-pulse" />
        </div>
      </div>
      <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-1/4 animate-pulse" />
      <div className="space-y-2">
        <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-full animate-pulse" />
        <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-4/5 animate-pulse" />
        <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-2/3 animate-pulse" />
      </div>
      <div className="flex gap-1.5 pt-1">
        <div className="h-5 w-14 bg-ink-100 dark:bg-ink-800 rounded-full animate-pulse" />
        <div className="h-5 w-16 bg-ink-100 dark:bg-ink-800 rounded-full animate-pulse" />
        <div className="h-5 w-12 bg-ink-100 dark:bg-ink-800 rounded-full animate-pulse" />
      </div>
    </div>
  );
}

// ── Grid of skeletons ──────────────────────────────────────────────────────────
export function NoteGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <NoteCardSkeleton key={i} />
      ))}
    </div>
  );
}
