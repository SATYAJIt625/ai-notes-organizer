'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, X, Sparkles, Tag, RefreshCw, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { Note, NoteFormData, NoteColor } from '@/types';
import { notesService } from '@/services/notesService';
import { getErrorMessage, NOTE_COLORS, COLOR_DOT_MAP, wordCount } from '@/lib/utils';
import ColorPicker from '@/components/ui/ColorPicker';

interface NoteFormProps {
  note?: Note;             // Provided when editing
  onSuccess?: (note: Note) => void;
}

const DEFAULT_CATEGORIES = ['General', 'Work', 'Personal', 'Ideas', 'Research', 'Learning', 'Health'];

export default function NoteForm({ note, onSuccess }: NoteFormProps) {
  const isEditing = !!note;
  const router = useRouter();

  const [form, setForm] = useState<NoteFormData>({
    title: note?.title || '',
    content: note?.content || '',
    category: note?.category || 'General',
    color: note?.color ?? null,
    tags: note?.tags || [],
  });

  const [tagInput, setTagInput] = useState('');
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [aiStatus, setAiStatus] = useState<'idle' | 'pending' | 'done'>('idle');
  const [savedNote, setSavedNote] = useState<Note | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Load existing categories from API
  useEffect(() => {
    notesService.getCategories().then((cats) => {
      const merged = [...new Set([...DEFAULT_CATEGORIES, ...cats])];
      setCategories(merged);
    }).catch(() => {}); // Silently fail
  }, []);

  // Poll for AI enrichment after note is saved
  useEffect(() => {
    if (!savedNote || aiStatus !== 'pending') return;

    const noteId = savedNote._id;
    let attempts = 0;
    const maxAttempts = 12; // Poll for up to 60 seconds

    const poll = async () => {
      attempts++;
      try {
        const fresh = await notesService.getNoteById(noteId);
        if (fresh.aiGenerated?.tags && fresh.aiGenerated?.summary) {
          setSavedNote(fresh);
          setAiStatus('done');
          toast.success('✨ AI tags and summary are ready!', { duration: 3000 });
          return;
        }
      } catch { /* ignore */ }

      if (attempts < maxAttempts) {
        setTimeout(poll, 5000);
      } else {
        setAiStatus('done'); // Give up polling
      }
    };

    const timer = setTimeout(poll, 4000); // Start polling after 4s
    return () => clearTimeout(timer);
  }, [savedNote, aiStatus]);

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleChange = (field: keyof NoteFormData, value: string | NoteColor | string[]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag) return;
    if ((form.tags || []).includes(tag)) {
      toast.error('Tag already added');
      return;
    }
    if ((form.tags || []).length >= 10) {
      toast.error('Maximum 10 tags allowed');
      return;
    }
    handleChange('tags', [...(form.tags || []), tag]);
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    handleChange('tags', (form.tags || []).filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag();
    }
    if (e.key === 'Backspace' && !tagInput && (form.tags || []).length > 0) {
      handleRemoveTag(form.tags![form.tags!.length - 1]);
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter a title');
      return;
    }
    if (!form.content.trim()) {
      toast.error('Please enter some content');
      return;
    }

    setIsSaving(true);
    try {
      let result: Note;
      if (isEditing) {
        result = await notesService.updateNote(note._id, form);
        toast.success('Note updated');
      } else {
        result = await notesService.createNote(form);
        toast.success('Note saved! AI is generating tags…');
        setSavedNote(result);
        setAiStatus('pending');
      }

      setIsDirty(false);
      onSuccess?.(result);

      if (!isEditing) {
        router.push(`/dashboard/notes/${result._id}`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (isDirty && !confirm('Discard unsaved changes?')) return;
    router.back();
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  const words = wordCount(form.content);
  const chars = form.content.length;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">

      {/* ── Toolbar ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={handleCancel} className="btn-ghost gap-2">
          <X size={16} />
          <span className="hidden sm:inline">Cancel</span>
        </button>

        <div className="flex items-center gap-2">
          {/* AI Status Badge */}
          {aiStatus === 'pending' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-50 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400 text-xs font-medium">
              <Sparkles size={12} className="animate-pulse-soft" />
              AI processing…
            </div>
          )}
          {aiStatus === 'done' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sage-50 dark:bg-sage-900/30 text-sage-700 dark:text-sage-400 text-xs font-medium">
              <Sparkles size={12} />
              AI complete
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary gap-2"
          >
            {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {isSaving ? 'Saving…' : isEditing ? 'Update' : 'Save Note'}
          </button>
        </div>
      </div>

      <div className="card p-6 sm:p-8 space-y-6">

        {/* ── Title ─────────────────────────────────────────────────────────── */}
        <div>
          <input
            type="text"
            className="w-full font-display text-2xl sm:text-3xl font-medium text-ink-900 dark:text-ink-50 bg-transparent border-none outline-none placeholder:text-ink-300 dark:placeholder:text-ink-700 leading-tight"
            placeholder="Note title…"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            maxLength={200}
          />
          <div className="mt-1 h-px bg-ink-100 dark:bg-ink-800" />
        </div>

        {/* ── Metadata Row ───────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Category */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-ink-500 dark:text-ink-400 uppercase tracking-wide">
              Category
            </label>
            <select
              className="text-sm bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg px-2.5 py-1.5 text-ink-700 dark:text-ink-300 focus:outline-none focus:ring-2 focus:ring-accent-400"
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="custom">+ Custom…</option>
            </select>
          </div>

          {/* Color Picker */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-ink-500 dark:text-ink-400 uppercase tracking-wide">
              Color
            </label>
            <ColorPicker
              value={form.color ?? null}
              onChange={(color) => handleChange('color', color)}
            />
          </div>
        </div>

        {/* Custom category input */}
        {form.category === 'custom' && (
          <div className="animate-slide-up">
            <input
              type="text"
              className="input text-sm"
              placeholder="Enter custom category…"
              autoFocus
              onBlur={(e) => {
                const val = e.target.value.trim();
                handleChange('category', val || 'General');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value.trim();
                  handleChange('category', val || 'General');
                }
              }}
            />
          </div>
        )}

        {/* ── Content ───────────────────────────────────────────────────────── */}
        <div>
          <textarea
            className="w-full min-h-[280px] sm:min-h-[360px] font-body text-sm sm:text-base text-ink-800 dark:text-ink-200 bg-transparent border-none outline-none placeholder:text-ink-300 dark:placeholder:text-ink-700 leading-relaxed resize-none"
            placeholder="Start writing your note…

Tip: The longer and more detailed your note, the better AI can tag and summarize it."
            value={form.content}
            onChange={(e) => handleChange('content', e.target.value)}
            maxLength={50000}
          />

          {/* Word count */}
          <div className="flex justify-end mt-2">
            <span className="text-xs text-ink-400 dark:text-ink-600 font-mono">
              {words} words · {chars.toLocaleString()} chars
            </span>
          </div>
        </div>

        {/* ── Tags ──────────────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Tag size={14} className="text-ink-400" />
            <label className="text-xs font-medium text-ink-500 dark:text-ink-400 uppercase tracking-wide">
              Tags
            </label>
            <span className="text-xs text-ink-400 dark:text-ink-600">
              (AI will auto-generate · you can also add manually)
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 p-3 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800/50 min-h-[44px]">
            {(form.tags || []).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-100 dark:bg-accent-900/40 text-accent-700 dark:text-accent-400 text-xs font-medium"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-accent-900 dark:hover:text-accent-200 ml-0.5"
                >
                  ×
                </button>
              </span>
            ))}

            <input
              type="text"
              className="flex-1 min-w-[120px] bg-transparent text-sm text-ink-700 dark:text-ink-300 placeholder:text-ink-400 focus:outline-none"
              placeholder={
                (form.tags || []).length === 0
                  ? 'Type a tag and press Enter…'
                  : 'Add tag…'
              }
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              onBlur={handleAddTag}
            />
          </div>
        </div>

        {/* ── AI Generated Content Preview (when editing) ─────────────────── */}
        {isEditing && note.summary && (
          <div className="p-4 rounded-xl bg-sage-50 dark:bg-sage-950/30 border border-sage-200 dark:border-sage-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-sage-600 dark:text-sage-400" />
                <span className="text-xs font-semibold text-sage-700 dark:text-sage-400 uppercase tracking-wide">
                  AI Summary
                </span>
              </div>
            </div>
            <div className="space-y-1">
              {note.summary.split('\n').filter(Boolean).map((line, i) => (
                <p key={i} className="text-sm text-sage-800 dark:text-sage-300 leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Keyboard Shortcut Hint ─────────────────────────────────────────── */}
      <p className="text-center text-xs text-ink-400 dark:text-ink-600 mt-4">
        Press <kbd className="px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-800 font-mono text-ink-600 dark:text-ink-400 text-xs">Ctrl+S</kbd> to save
      </p>
    </div>
  );
}
