'use client';

import { Rss, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface EmptyStateProps {
  hasFilters: boolean;
  onAddPerson: () => void;
}

export function EmptyState({ hasFilters, onAddPerson }: EmptyStateProps) {
  if (hasFilters) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-24 px-6 text-center">
        <Rss size={40} className="text-gray-300 dark:text-gray-700 mb-4" />
        <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-1">
          No updates found
        </h2>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          Try adjusting your filters or wait for new content.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full py-24 px-6 text-center">
      <UserPlus size={40} className="text-gray-300 dark:text-gray-700 mb-4" />
      <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-2">
        No people yet
      </h2>
      <p className="text-sm text-gray-400 dark:text-gray-500 mb-6 max-w-xs">
        Add people you follow and their feeds will show up here automatically.
      </p>
      <Button variant="primary" onClick={onAddPerson}>
        <UserPlus size={16} />
        Add your first person
      </Button>
    </div>
  );
}
