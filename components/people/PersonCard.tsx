'use client';

import type { Person } from '@/lib/types';
import { PlatformBadge } from '@/components/ui/Badge';

interface PersonCardProps {
  person: Person;
  unreadCount: number;
  onClick: () => void;
  isActive: boolean;
}

export function PersonCard({ person, unreadCount, onClick, isActive }: PersonCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 rounded-xl p-3 text-left transition-colors ${
        isActive
          ? 'bg-indigo-50 dark:bg-indigo-950'
          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
      }`}
    >
      {person.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={person.avatarUrl}
          alt={person.name}
          className="h-9 w-9 rounded-full object-cover shrink-0"
        />
      ) : (
        <div className="h-9 w-9 rounded-full bg-indigo-200 dark:bg-indigo-800 flex items-center justify-center text-sm font-bold text-indigo-700 dark:text-indigo-200 shrink-0">
          {person.name[0]?.toUpperCase()}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {person.name}
          </span>
          {unreadCount > 0 && (
            <span className="shrink-0 rounded-full bg-indigo-600 px-1.5 py-0.5 text-xs font-medium text-white">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {person.links.map((link) => (
            <PlatformBadge key={link.platform} platform={link.platform} />
          ))}
        </div>
      </div>
    </button>
  );
}
