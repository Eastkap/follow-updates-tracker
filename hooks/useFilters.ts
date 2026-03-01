import { useStore } from '@/lib/store';
import type { Filters } from '@/lib/types';

export function useFilters() {
  const filters = useStore((s) => s.filters);
  const setFilter = useStore((s) => s.setFilter);
  const clearFilters = useStore((s) => s.clearFilters);
  const allItems = useStore((s) => s.feedItems);

  const hasActiveFilters =
    filters.personId !== null ||
    filters.platform !== null ||
    filters.showUnreadOnly;

  const filteredItems = allItems.filter((item) => {
    if (filters.personId && item.personId !== filters.personId) return false;
    if (filters.platform && item.platform !== filters.platform) return false;
    if (filters.showUnreadOnly && item.isRead) return false;
    return true;
  });

  return {
    filters,
    setFilter,
    clearFilters,
    filteredItems,
    hasActiveFilters,
  };
}
