'use client';

import useSWR from 'swr';
import { useStore } from '@/lib/store';
import { getPersonRssLinks, makeFeedItemId } from '@/lib/rss';
import { fetchFeed } from '@/lib/fetcher';
import type { FeedItem } from '@/lib/types';

const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

export function useFeed() {
  const people = useStore((s) => s.people);
  const mergeFeedItems = useStore((s) => s.mergeFeedItems);
  const setLastRefreshed = useStore((s) => s.setLastRefreshed);

  // Collect all (personId, platform, rssUrl) tuples
  const rssTargets = people.flatMap((person) =>
    getPersonRssLinks(person.id, person.links)
  );

  // Use the list of RSS URLs as SWR key — refetch when people change
  const swrKey = rssTargets.length > 0
    ? rssTargets.map((t) => t.rssUrl).join(',')
    : null;

  useSWR(
    swrKey,
    async () => {
      const results = await Promise.allSettled(
        rssTargets.map(async ({ personId, platform, rssUrl }) => {
          const data = await fetchFeed(rssUrl);
          return { personId, platform, items: data.items };
        })
      );

      const newItems: FeedItem[] = [];
      const now = Date.now();

      for (const result of results) {
        if (result.status !== 'fulfilled') continue;
        const { personId, platform, items } = result.value;
        for (const item of items) {
          if (!item.url) continue;
          newItems.push({
            id: makeFeedItemId(personId, item.url),
            personId,
            platform,
            title: item.title,
            url: item.url,
            summary: item.summary || undefined,
            publishedAt: item.publishedAt,
            isRead: false,
            fetchedAt: now,
          });
        }
      }

      mergeFeedItems(newItems);
      setLastRefreshed(now);
      return newItems.length;
    },
    {
      refreshInterval: REFRESH_INTERVAL,
      revalidateOnFocus: false,
      // Don't dedupe by default so manual refresh always fires
      dedupingInterval: 30_000,
    }
  );
}
