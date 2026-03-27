'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'All Notes',
  '/dashboard/search': 'Smart Search',
  '/dashboard/notes/new': 'New Note',
};

export default function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const title = ROUTE_TITLES[pathname] || 'Notes';
  const isEditing = pathname.startsWith('/dashboard/notes/');

  return (
    <header className="sticky top-0 z-20 bg-ink-50/80 dark:bg-ink-950/80 backdrop-blur-md border-b border-ink-100 dark:border-ink-800">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-14 lg:pl-6">
        <div className="flex items-center gap-3">
          {/* Spacer for mobile hamburger */}
          <div className="w-8 lg:hidden" />
          <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">
            {title}
          </h1>
        </div>

        {!isEditing && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/dashboard/search')}
              className="btn-ghost p-2 rounded-lg"
              aria-label="Search"
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => router.push('/dashboard/notes/new')}
              className="btn-primary text-sm py-2 px-3"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">New Note</span>
            </button>
          </div>
        )}

        {isEditing && user && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-accent-500 flex items-center justify-center">
              <span className="text-white text-xs font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
