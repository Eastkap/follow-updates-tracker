'use client';

import { Plus, Trash2, Edit2 } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useFilters } from '@/hooks/useFilters';
import { PlatformBadge } from '@/components/ui/Badge';
import { Toggle } from '@/components/ui/Toggle';
import { EditPersonModal } from '@/components/people/EditPersonModal';
import type { Person, Platform } from '@/lib/types';

const ALL_PLATFORMS: Platform[] = ['github', 'youtube', 'twitter', 'rss'];

interface SidebarProps {
  onAddPerson: () => void;
}

export function Sidebar({ onAddPerson }: SidebarProps) {
  const people = useStore((s) => s.people);
  const feedItems = useStore((s) => s.feedItems);
  const removePerson = useStore((s) => s.removePerson);
  const markAllRead = useStore((s) => s.markAllRead);
  const { filters, setFilter } = useFilters();
  const [editPerson, setEditPerson] = useState<Person | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function unreadCountFor(personId: string) {
    return feedItems.filter((f) => f.personId === personId && !f.isRead).length;
  }

  function handleDeletePerson(id: string) {
    if (confirmDelete === id) {
      removePerson(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* All / Unread toggle */}
      <div className="flex flex-col gap-2">
        <button
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            filters.personId === null && filters.platform === null
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
              : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
          }`}
          onClick={() => {
            setFilter('personId', null);
            setFilter('platform', null);
          }}
        >
          <span>All updates</span>
          <span className="text-xs text-gray-400">
            {feedItems.filter((f) => !f.isRead).length > 0
              ? `${feedItems.filter((f) => !f.isRead).length} unread`
              : ''}
          </span>
        </button>

        <Toggle
          checked={filters.showUnreadOnly}
          onChange={(v) => setFilter('showUnreadOnly', v)}
          label="Unread only"
          id="unread-toggle"
        />
      </div>

      {/* Platform filters */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
          Platforms
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_PLATFORMS.map((platform) => {
            const active = filters.platform === platform;
            const count = feedItems.filter(
              (f) => f.platform === platform && !f.isRead
            ).length;
            return (
              <button
                key={platform}
                onClick={() =>
                  setFilter('platform', active ? null : platform)
                }
                className={`transition-opacity ${active ? 'opacity-100' : 'opacity-60 hover:opacity-90'}`}
              >
                <PlatformBadge platform={platform} />
                {count > 0 && (
                  <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* People list */}
      <div className="flex-1">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            People
          </p>
          <button
            onClick={onAddPerson}
            className="rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            aria-label="Add person"
          >
            <Plus size={14} />
          </button>
        </div>

        {people.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-gray-500 italic">
            No people yet. Add someone!
          </p>
        ) : (
          <ul className="space-y-0.5">
            {people.map((person) => {
              const unread = unreadCountFor(person.id);
              const active = filters.personId === person.id;
              return (
                <li key={person.id}>
                  <div
                    className={`group flex items-center gap-2 rounded-lg px-2 py-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    onClick={() =>
                      setFilter('personId', active ? null : person.id)
                    }
                  >
                    {/* Avatar */}
                    {person.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={person.avatarUrl}
                        alt={person.name}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-200 dark:bg-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-200 shrink-0">
                        {person.name[0]?.toUpperCase()}
                      </div>
                    )}

                    {/* Name */}
                    <span
                      className={`flex-1 text-sm truncate ${
                        active
                          ? 'font-medium text-indigo-700 dark:text-indigo-300'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {person.name}
                    </span>

                    {/* Unread badge */}
                    {unread > 0 && (
                      <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                        {unread}
                      </span>
                    )}

                    {/* Actions */}
                    <div className="hidden group-hover:flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditPerson(person);
                        }}
                        className="rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        aria-label="Edit"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePerson(person.id);
                        }}
                        className={`rounded p-0.5 transition-colors ${
                          confirmDelete === person.id
                            ? 'text-red-600'
                            : 'text-gray-400 hover:text-red-500'
                        }`}
                        aria-label="Delete"
                        title={confirmDelete === person.id ? 'Click again to confirm' : 'Remove'}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Mark all read */}
      {feedItems.some((f) => !f.isRead) && (
        <button
          onClick={() => markAllRead(filters.personId ?? undefined)}
          className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-left"
        >
          Mark all as read
          {filters.personId ? ' for this person' : ''}
        </button>
      )}

      {editPerson && (
        <EditPersonModal
          person={editPerson}
          onClose={() => setEditPerson(null)}
        />
      )}
    </div>
  );
}
