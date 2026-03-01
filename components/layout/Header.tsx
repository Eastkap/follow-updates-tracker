'use client';

import { Plus, RefreshCw, Menu } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/Button';
import { formatDistanceToNow } from 'date-fns';

interface HeaderProps {
  onAddPerson: () => void;
  onToggleSidebar: () => void;
}

export function Header({ onAddPerson, onToggleSidebar }: HeaderProps) {
  const lastRefreshed = useStore((s) => s.lastRefreshed);
  const feedItems = useStore((s) => s.feedItems);
  const unreadCount = feedItems.filter((f) => !f.isRead).length;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 gap-3">
      {/* Left: hamburger (mobile) + title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">
          Follow Tracker
          {unreadCount > 0 && (
            <span className="ml-2 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-medium text-white">
              {unreadCount}
            </span>
          )}
        </h1>
      </div>

      {/* Right: last refreshed + add */}
      <div className="flex items-center gap-2">
        {lastRefreshed && (
          <span className="hidden text-xs text-gray-400 dark:text-gray-500 sm:block">
            <RefreshCw size={12} className="inline mr-1" />
            {formatDistanceToNow(lastRefreshed, { addSuffix: true })}
          </span>
        )}
        <Button variant="primary" size="sm" onClick={onAddPerson}>
          <Plus size={14} />
          Add person
        </Button>
      </div>
    </header>
  );
}
