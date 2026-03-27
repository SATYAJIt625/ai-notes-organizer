'use client';

import { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import clsx from 'clsx';
import { NoteColor } from '@/types';
import { NOTE_COLORS, COLOR_DOT_MAP } from '@/lib/utils';

interface ColorPickerProps {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-sm transition-colors',
          'border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800',
          'hover:border-ink-300 dark:hover:border-ink-600 text-ink-600 dark:text-ink-400'
        )}
      >
        {value ? (
          <span className={clsx('w-3.5 h-3.5 rounded-full', COLOR_DOT_MAP[value])} />
        ) : (
          <Palette size={14} />
        )}
        <span className="capitalize">{value || 'None'}</span>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1.5 z-20 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl shadow-modal p-2 animate-scale-in">
          <div className="grid grid-cols-4 gap-1.5 w-36">
            {NOTE_COLORS.map((color) => (
              <button
                key={color ?? 'none'}
                type="button"
                onClick={() => { onChange(color); setOpen(false); }}
                className={clsx(
                  'w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150',
                  'hover:scale-110 hover:shadow-sm',
                  color === null
                    ? 'border-2 border-dashed border-ink-300 dark:border-ink-600'
                    : COLOR_DOT_MAP[color]
                )}
                title={color ?? 'No color'}
              >
                {value === color && (
                  <Check size={12} className={color ? 'text-white' : 'text-ink-500'} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
