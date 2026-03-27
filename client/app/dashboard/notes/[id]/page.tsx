'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Edit3, Trash2, Pin, PinOff, RefreshCw,
  Sparkles, Tag, Calendar, Clock, FileText, Copy, Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { Note } from '@/types';
import { notesService } from '@/services/notesService';
import { formatDate, NOTE_COLOR_MAP, wordCount } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Loading';

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPinning, setIsPinning] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [copied, setCopied] = useState(false);

  // ─── Load Note ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await notesService.getNoteById(id);
        setNote(data);
      } catch {
        toast.error('Note not found');
        router.push('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleTogglePin = async () => {
    if (!note) return;
    setIsPinning(true);
    try {
      const updated = await notesService.togglePin(note._id, !note.isPinned);
      setNote(updated);
      toast.success(updated.isPinned ? 'Note pinned' : 'Note unpinned');
    } catch {
      toast.error('Failed to update pin');
    } finally {
      setIsPinning(false);
    }
  };

  const handleDelete = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }
    setIsDeleting(true);
    try {
      await notesService.deleteNote(id);
      toast.success('Note deleted');
      router.push('/dashboard');
    } catch {
      toast.error('Failed to delete note');
      setIsDeleting(false);
    }
  };

  const handleRegenerateAI = async () => {
    if (!note) return;
    setIsRegenerating(true);
    try {
      const updated = await notesService.regenerateAI(note._id);
      setNote(updated);
      toast.success('AI content regenerated successfully');
    } catch {
      toast.error('Failed to regenerate AI content');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleCopyContent = async () => {
    if (!note) return;
    await navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) return <PageLoader message="Loading note…" />;
  if (!note) return null;

  const colorStyles = note.color ? NOTE_COLOR_MAP[note.color] : null;
  const summaryLines = note.summary?.split('\n').filter(Boolean) || [];
  const words = wordCount(note.content);

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* ── Top Actions ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/dashboard" className="btn-ghost gap-2">
          <ArrowLeft size={16} />
          <span className="hidden sm:inline">Back</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyContent}
            className="btn-ghost p-2 rounded-lg"
            title="Copy content"
          >
            {copied ? <Check size={16} className="text-sage-600" /> : <Copy size={16} />}
          </button>

          <button
            onClick={handleTogglePin}
            disabled={isPinning}
            className={clsx(
              'btn-ghost p-2 rounded-lg',
              note.isPinned && 'text-accent-600 bg-accent-50 dark:bg-accent-900/30'
            )}
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            {isPinning ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin block" />
            ) : note.isPinned ? (
              <PinOff size={16} />
            ) : (
              <Pin size={16} />
            )}
          </button>

          <button
            onClick={handleRegenerateAI}
            disabled={isRegenerating}
            className="btn-ghost p-2 rounded-lg"
            title="Regenerate AI tags & summary"
          >
            <RefreshCw size={16} className={isRegenerating ? 'animate-spin' : ''} />
          </button>

          <Link href={`/dashboard/notes/${id}/edit`} className="btn-secondary gap-2">
            <Edit3 size={15} />
            Edit
          </Link>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className={clsx(
              'btn-ghost p-2 rounded-lg transition-colors',
              showDeleteConfirm
                ? 'text-red-600 bg-red-50 dark:bg-red-950/30 hover:bg-red-100'
                : 'text-ink-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20'
            )}
            title={showDeleteConfirm ? 'Click to confirm delete' : 'Delete note'}
            onBlur={() => setTimeout(() => setShowDeleteConfirm(false), 200)}
          >
            {isDeleting ? (
              <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin block" />
            ) : (
              <Trash2 size={16} />
            )}
          </button>
        </div>
      </div>

      {/* ── Note Content ────────────────────────────────────────────────────── */}
      <article
        className={clsx(
          'rounded-2xl border overflow-hidden',
          colorStyles
            ? `${colorStyles.bg} ${colorStyles.border} ${colorStyles.darkBg}`
            : 'bg-white dark:bg-ink-900 border-ink-100 dark:border-ink-800'
        )}
      >
        {/* Color accent strip for pinned */}
        {note.isPinned && (
          <div className="h-1 bg-accent-500" />
        )}

        <div className="p-6 sm:p-8">
          {/* Category + Meta */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {note.category && (
              <span className="badge badge-default">{note.category}</span>
            )}
            <div className="flex items-center gap-1.5 text-xs text-ink-400 dark:text-ink-500">
              <Calendar size={12} />
              Created {formatDate(note.createdAt)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-ink-400 dark:text-ink-500">
              <Clock size={12} />
              Updated {formatDate(note.updatedAt)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-ink-400 dark:text-ink-500">
              <FileText size={12} />
              {words} words
            </div>
          </div>

          {/* Title */}
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink-900 dark:text-ink-50 leading-tight mb-6">
            {note.title}
          </h1>

          {/* AI Summary Block */}
          {summaryLines.length > 0 && (
            <div className="mb-6 p-4 rounded-xl bg-sage-50 dark:bg-sage-950/30 border border-sage-200 dark:border-sage-800">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-sage-600 dark:text-sage-400" />
                <span className="text-xs font-semibold text-sage-700 dark:text-sage-400 uppercase tracking-wider">
                  AI Summary
                </span>
              </div>
              <ul className="space-y-2">
                {summaryLines.map((line, i) => (
                  <li key={i} className="text-sm text-sage-800 dark:text-sage-300 leading-relaxed flex gap-2">
                    <span className="text-sage-500 dark:text-sage-500 flex-shrink-0 mt-0.5">›</span>
                    <span>{line.replace(/^[•\-\*]\s*/, '')}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Loading summary */}
          {!note.summary && !note.aiGenerated?.summary && (
            <div className="mb-6 p-4 rounded-xl bg-accent-50 dark:bg-accent-950/20 border border-accent-200 dark:border-accent-900/50">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-accent-500 animate-pulse-soft" />
                <span className="text-xs text-accent-700 dark:text-accent-400">
                  AI is generating summary… (refresh to check)
                </span>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="prose prose-ink max-w-none">
            {note.content.split('\n').map((paragraph, i) => (
              paragraph.trim() ? (
                <p key={i} className="text-ink-800 dark:text-ink-200 leading-relaxed mb-4 text-base">
                  {paragraph}
                </p>
              ) : (
                <div key={i} className="h-2" />
              )
            ))}
          </div>
        </div>

        {/* Tags Footer */}
        {note.tags.length > 0 && (
          <div className={clsx(
            'px-6 sm:px-8 py-4 border-t flex flex-wrap gap-2',
            colorStyles
              ? `${colorStyles.border}`
              : 'border-ink-100 dark:border-ink-800'
          )}>
            <div className="flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-500 mr-1">
              <Tag size={12} />
              Tags
            </div>
            {note.tags.map((tag) => (
              <span
                key={tag}
                className={clsx(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
                  colorStyles
                    ? colorStyles.badge
                    : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
                )}
              >
                <span className="opacity-60">#</span>{tag}
              </span>
            ))}
            {note.aiGenerated?.tags && (
              <span className="text-xs text-ink-400 dark:text-ink-600 flex items-center gap-1 ml-1">
                <Sparkles size={10} />
                AI-generated
              </span>
            )}
          </div>
        )}
      </article>

      {/* Regenerate AI Hint */}
      {(!note.aiGenerated?.tags && !note.aiGenerated?.summary) && (
        <div className="mt-4 text-center">
          <button
            onClick={handleRegenerateAI}
            disabled={isRegenerating}
            className="btn-secondary gap-2 text-sm"
          >
            <RefreshCw size={14} className={isRegenerating ? 'animate-spin' : ''} />
            {isRegenerating ? 'Generating AI content…' : 'Generate AI Tags & Summary'}
          </button>
        </div>
      )}
    </div>
  );
}
