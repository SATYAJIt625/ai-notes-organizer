'use client';

import { BookOpen, Tag, Sparkles, Pin } from 'lucide-react';
import { Note } from '@/types';

interface StatsBarProps {
  notes: Note[];
}

export default function StatsBar({ notes }: StatsBarProps) {
  const total = notes.length;
  const pinned = notes.filter((n) => n.isPinned).length;
  const withTags = notes.filter((n) => n.tags.length > 0).length;
  const withSummary = notes.filter((n) => n.summary).length;
  const aiCoverage = total > 0 ? Math.round((withSummary / total) * 100) : 0;

  const stats = [
    { label: 'Notes', value: total, icon: BookOpen, color: 'text-ink-600 dark:text-ink-400' },
    { label: 'Pinned', value: pinned, icon: Pin, color: 'text-accent-600 dark:text-accent-400' },
    { label: 'Tagged', value: withTags, icon: Tag, color: 'text-sage-600 dark:text-sage-400' },
    { label: 'AI Coverage', value: `${aiCoverage}%`, icon: Sparkles, color: 'text-purple-600 dark:text-purple-400' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <div
          key={label}
          className="card px-4 py-3 flex items-center gap-3"
        >
          <Icon size={16} className={color} />
          <div>
            <p className="text-lg font-display font-semibold text-ink-900 dark:text-ink-50 leading-none">
              {value}
            </p>
            <p className="text-xs text-ink-500 dark:text-ink-500 mt-0.5">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
