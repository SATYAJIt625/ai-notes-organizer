'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pin, PinOff, Trash2, Edit3, RefreshCw, Tag, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { Note } from '@/types';
import { formatDate, truncate, NOTE_COLOR_MAP } from '@/lib/utils';
import { notesService } from '@/services/notesService';

interface NoteCardProps {
  note: Note;
  onDelete: (id: string) => void;
  onUpdate: (note: Note) => void;
  style?: React.CSSProperties;
}

export default function NoteCard({ note, onDelete, onUpdate, style }: NoteCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPinning, setIsPinning] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const colorStyles = note.color ? NOTE_COLOR_MAP[note.color] : null;

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const handleTogglePin = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPinning(true);
    try {
      const updated = await notesService.togglePin(note._id, !note.isPinned);
      onUpdate(updated);
      toast.success(updated.isPinned ? 'Note pinned' : 'Note unpinned');
    } catch {
      toast.error('Failed to update pin');
    } finally {
      setIsPinning(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!showConfirmDelete) {
      setShowConfirmDelete(true);
      setTimeout(() => setShowConfirmDelete(false), 3000);
      return;
    }
    setIsDeleting(true);
    try {
      await notesService.deleteNote(note._id);
      onDelete(note._id);
      toast.success('Note deleted');
    } catch {
      toast.error('Failed to delete note');
      setIsDeleting(false);
    }
  };

  const handleRegenerate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsRegenerating(true);
    try {
      const updated = await notesService.regenerateAI(note._id);
      onUpdate(updated);
      toast.success('AI content regenerated');
    } catch {
      toast.error('Failed to regenerate AI content');
    } finally {
      setIsRegenerating(false);
    }
  };

  // ─── Summary lines ─────────────────────────────────────────────────────────
  const summaryLines = note.summary
    ? note.summary.split('\n').filter(Boolean).slice(0, 3)
    : [];

  return (
    <div
      style={style}
      className={clsx(
        'group relative rounded-xl border transition-all duration-200 overflow-hidden',
        'hover:shadow-card-hover hover:-translate-y-0.5',
        'animate-slide-up',
        colorStyles
          ? `${colorStyles.bg} ${colorStyles.border} ${colorStyles.darkBg}`
          : 'bg-white dark:bg-ink-900 border-ink-100 dark:border-ink-800'
      )}
    >
      {/* Pin indicator strip */}
      {note.isPinned && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-accent-500" />
      )}

      <Link href={`/dashboard/notes/${note._id}`} className="block p-5">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className={clsx(
            'font-display font-medium leading-snug text-base line-clamp-2 flex-1',
            colorStyles ? 'text-ink-900 dark:text-ink-100' : 'text-ink-900 dark:text-ink-50'
          )}>
            {note.title}
          </h3>

          {/* Action buttons - visible on hover */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0">
            <button
              onClick={handleTogglePin}
              disabled={isPinning}
              className={clsx(
                'p-1.5 rounded-lg transition-colors',
                note.isPinned
                  ? 'text-accent-600 bg-accent-50 hover:bg-accent-100 dark:bg-accent-900/30'
                  : 'text-ink-400 hover:text-ink-600 hover:bg-ink-100 dark:hover:bg-ink-700'
              )}
              title={note.isPinned ? 'Unpin' : 'Pin'}
            >
              {isPinning ? (
                <span className="block w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
              ) : note.isPinned ? (
                <PinOff size={13} />
              ) : (
                <Pin size={13} />
              )}
            </button>

            <Link
              href={`/dashboard/notes/${note._id}/edit`}
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 rounded-lg text-ink-400 hover:text-ink-600 hover:bg-ink-100 dark:hover:bg-ink-700 transition-colors"
              title="Edit"
            >
              <Edit3 size={13} />
            </Link>

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className={clsx(
                'p-1.5 rounded-lg transition-colors',
                showConfirmDelete
                  ? 'text-red-600 bg-red-50 dark:bg-red-900/30'
                  : 'text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
              )}
              title={showConfirmDelete ? 'Click again to confirm' : 'Delete'}
            >
              {isDeleting ? (
                <span className="block w-3.5 h-3.5 border border-red-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Trash2 size={13} />
              )}
            </button>
          </div>
        </div>

        {/* Category + Date */}
        <div className="flex items-center gap-2 mb-3">
          {note.category && note.category !== 'General' && (
            <span className="badge badge-default text-xs">{note.category}</span>
          )}
          <span className="text-xs text-ink-400 dark:text-ink-500">
            {formatDate(note.updatedAt)}
          </span>
        </div>

        {/* AI Summary */}
        {summaryLines.length > 0 ? (
          <div className="mb-3 space-y-1">
            {summaryLines.map((line, i) => (
              <p key={i} className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed line-clamp-1">
                {line}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-500 dark:text-ink-400 leading-relaxed line-clamp-3 mb-3">
            {truncate(note.content, 150)}
          </p>
        )}

        {/* Tags */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {note.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className={clsx(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs',
                  colorStyles
                    ? colorStyles.badge
                    : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
                )}
              >
                <Tag size={9} />
                {tag}
              </span>
            ))}
            {note.tags.length > 4 && (
              <span className="text-xs text-ink-400 dark:text-ink-500 px-1">
                +{note.tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* AI pending indicator */}
        {(!note.aiGenerated?.tags || !note.aiGenerated?.summary) && note.tags.length === 0 && !note.summary && (
          <div className="flex items-center gap-1.5 mt-3 text-xs text-ink-400 dark:text-ink-500">
            <Sparkles size={11} className="animate-pulse-soft text-accent-500" />
            <span>AI is processing…</span>
          </div>
        )}
      </Link>

      {/* Regenerate AI button - bottom of card, visible on hover */}
      {(note.aiGenerated?.tags || note.aiGenerated?.summary) && (
        <div className="px-5 pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"
          >
            <RefreshCw size={10} className={isRegenerating ? 'animate-spin' : ''} />
            {isRegenerating ? 'Regenerating…' : 'Refresh AI'}
          </button>
        </div>
      )}
    </div>
  );
}
