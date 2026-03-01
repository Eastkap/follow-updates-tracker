import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Person, FeedItem, Filters, Platform } from './types';

interface StoreState {
  people: Person[];
  feedItems: FeedItem[];
  filters: Filters;
  lastRefreshed: number | null;

  // People actions
  addPerson: (person: Person) => void;
  removePerson: (id: string) => void;
  updatePerson: (id: string, updates: Partial<Omit<Person, 'id' | 'createdAt'>>) => void;

  // Feed actions
  mergeFeedItems: (items: FeedItem[]) => void;
  markRead: (id: string) => void;
  markAllRead: (personId?: string) => void;
  setLastRefreshed: (ts: number) => void;

  // Filter actions
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  clearFilters: () => void;
}

const MAX_ITEMS_PER_PERSON = 500;

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      people: [],
      feedItems: [],
      filters: {
        personId: null,
        platform: null,
        showUnreadOnly: false,
      },
      lastRefreshed: null,

      addPerson: (person) =>
        set((state) => ({ people: [...state.people, person] })),

      removePerson: (id) =>
        set((state) => ({
          people: state.people.filter((p) => p.id !== id),
          feedItems: state.feedItems.filter((f) => f.personId !== id),
          filters:
            state.filters.personId === id
              ? { ...state.filters, personId: null }
              : state.filters,
        })),

      updatePerson: (id, updates) =>
        set((state) => ({
          people: state.people.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      mergeFeedItems: (incoming) =>
        set((state) => {
          const existingMap = new Map(state.feedItems.map((f) => [f.id, f]));

          for (const item of incoming) {
            const existing = existingMap.get(item.id);
            // Preserve isRead; update everything else
            existingMap.set(item.id, {
              ...item,
              isRead: existing?.isRead ?? false,
            });
          }

          // Cap at MAX_ITEMS_PER_PERSON, sorted by publishedAt desc
          const byPerson = new Map<string, FeedItem[]>();
          for (const item of existingMap.values()) {
            const arr = byPerson.get(item.personId) ?? [];
            arr.push(item);
            byPerson.set(item.personId, arr);
          }

          const capped: FeedItem[] = [];
          for (const items of byPerson.values()) {
            items.sort((a, b) => b.publishedAt - a.publishedAt);
            capped.push(...items.slice(0, MAX_ITEMS_PER_PERSON));
          }

          return { feedItems: capped };
        }),

      markRead: (id) =>
        set((state) => ({
          feedItems: state.feedItems.map((f) =>
            f.id === id ? { ...f, isRead: true } : f
          ),
        })),

      markAllRead: (personId) =>
        set((state) => ({
          feedItems: state.feedItems.map((f) =>
            !personId || f.personId === personId ? { ...f, isRead: true } : f
          ),
        })),

      setLastRefreshed: (ts) => set({ lastRefreshed: ts }),

      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),

      clearFilters: () =>
        set({
          filters: { personId: null, platform: null, showUnreadOnly: false },
        }),
    }),
    {
      name: 'fut-store',
    }
  )
);
