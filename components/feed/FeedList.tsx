'use client';

import { useStore } from '@/lib/store';
import { useFilters } from '@/hooks/useFilters';
import { FeedItem } from './FeedItem';
import { EmptyState } from './EmptyState';

interface FeedListProps {
  onAddPerson: () => void;
}

export function FeedList({ onAddPerson }: FeedListProps) {
  const people = useStore((s) => s.people);
  const allItems = useStore((s) => s.feedItems);
  const { filteredItems, hasActiveFilters } = useFilters();

  const personMap = new Map(people.map((p) => [p.id, p]));

  const sorted = [...filteredItems].sort((a, b) => b.publishedAt - a.publishedAt);

  if (people.length === 0) {
    return <EmptyState hasFilters={false} onAddPerson={onAddPerson} />;
  }

  if (sorted.length === 0) {
    return (
      <EmptyState
        hasFilters={hasActiveFilters || allItems.length === 0}
        onAddPerson={onAddPerson}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 max-w-2xl mx-auto w-full">
      {sorted.map((item) => {
        const person = personMap.get(item.personId);
        if (!person) return null;
        return (
          <FeedItem
            key={item.id}
            item={item}
            personName={person.name}
            personAvatarUrl={person.avatarUrl}
          />
        );
      })}
    </div>
  );
}
