'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, Search, Plus, Tag, Moon, Sun, LogOut,
  ChevronRight, BookOpen, Menu, X
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTheme } from '@/lib/themeContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const navItems = [
  { href: '/dashboard', label: 'All Notes', icon: LayoutDashboard },
  { href: '/dashboard/search', label: 'Smart Search', icon: Search },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    router.push('/auth/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-ink-100 dark:border-ink-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <BookOpen size={15} className="text-white" />
          </div>
          <span className="font-display text-lg font-semibold text-ink-900 dark:text-ink-50">
            AI Notes
          </span>
        </div>
      </div>

      {/* Create Note CTA */}
      <div className="px-4 pt-4">
        <Link
          href="/dashboard/notes/new"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 w-full btn-accent py-2.5 rounded-lg text-sm justify-center"
        >
          <Plus size={16} />
          New Note
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                isActive
                  ? 'bg-ink-900 dark:bg-ink-100 text-white dark:text-ink-900'
                  : 'text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100'
              )}
            >
              <Icon size={16} className="flex-shrink-0" />
              <span>{label}</span>
              {isActive && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          );
        })}

        <div className="pt-2 pb-1">
          <p className="px-3 text-xs font-semibold text-ink-400 dark:text-ink-600 uppercase tracking-wider mb-1">
            Browse
          </p>
        </div>

        <Link
          href="/dashboard?filter=pinned"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100 transition-all duration-150"
        >
          <Tag size={16} />
          Pinned Notes
        </Link>
      </nav>

      {/* Bottom: User + Controls */}
      <div className="border-t border-ink-100 dark:border-ink-800 px-4 py-4 space-y-2">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>

        {/* User Info */}
        {user && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-full bg-accent-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-900 dark:text-ink-100 truncate">{user.name}</p>
              <p className="text-xs text-ink-500 dark:text-ink-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 flex-col bg-white dark:bg-ink-900 border-r border-ink-100 dark:border-ink-800 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile: Hamburger button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 shadow-card"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={clsx(
          'lg:hidden fixed left-0 top-0 h-full w-72 bg-white dark:bg-ink-900 z-50 flex flex-col transition-transform duration-300 shadow-modal',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
