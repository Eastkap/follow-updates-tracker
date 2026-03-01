'use client';

import { ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useStore } from '@/lib/store';
import { PlatformBadge } from '@/components/ui/Badge';
import type { FeedItem as FeedItemType } from '@/lib/types';

const PLATFORM_BORDER: Record<string, string> = {
  github: 'border-l-gray-800 dark:border-l-gray-400',
  youtube: 'border-l-red-600',
  twitter: 'border-l-sky-500',
  rss: 'border-l-orange-500',
};

interface FeedItemProps {
  item: FeedItemType;
  personName: string;
  personAvatarUrl?: string;
}

export function FeedItem({ item, personName, personAvatarUrl }: FeedItemProps) {
  const markRead = useStore((s) => s.markRead);

  function handleClick() {
    if (!item.isRead) markRead(item.id);
  }

  const borderColor = PLATFORM_BORDER[item.platform] ?? 'border-l-gray-400';

  return (
    <article
      className={`group relative border-l-4 ${borderColor} ${
        item.isRead ? 'opacity-60' : ''
      } bg-white dark:bg-gray-900 rounded-r-xl px-5 py-4 shadow-sm hover:shadow-md transition-all cursor-pointer`}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {/* Person avatar */}
          {personAvatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={personAvatarUrl}
              alt={personName}
              className="h-5 w-5 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="h-5 w-5 rounded-full bg-indigo-200 dark:bg-indigo-800 flex items-center justify-center text-[10px] font-bold text-indigo-700 dark:text-indigo-200 shrink-0">
              {personName[0]?.toUpperCase()}
            </div>
          )}
          <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0">{personName}</span>
          <PlatformBadge platform={item.platform} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!item.isRead && (
            <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" aria-label="Unread" />
          )}
          <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
            {formatDistanceToNow(item.publishedAt, { addSuffix: true })}
          </span>
        </div>
      </div>

      <div className="mt-2">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-start gap-1 font-medium text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            if (!item.isRead) markRead(item.id);
          }}
        >
          <span className="leading-snug">{item.title}</span>
          <ExternalLink
            size={12}
            className="mt-0.5 shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity"
          />
        </a>

        {item.summary && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
            {item.summary}
          </p>
        )}
      </div>
    </article>
  );
}
