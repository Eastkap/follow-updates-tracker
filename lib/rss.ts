import type { Platform, PlatformLink } from './types';

/**
 * Given a platform + user-supplied URL, return the RSS/Atom feed URL.
 * Returns null if the platform doesn't support RSS or URL can't be resolved.
 */
export function resolveRssUrl(platform: Platform, url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  switch (platform) {
    case 'github': {
      // Accept: github.com/username or github.com/username/repo
      const match = trimmed.match(/github\.com\/([^/?#]+)/);
      if (match) {
        const username = match[1];
        return `https://github.com/${username}.atom`;
      }
      return null;
    }

    case 'youtube': {
      // Accept: youtube.com/@handle, youtube.com/c/channel, youtube.com/channel/UCxxx
      // Or just a bare @handle

      // Channel ID format
      const channelIdMatch = trimmed.match(/youtube\.com\/channel\/(UC[^/?#]+)/);
      if (channelIdMatch) {
        return `https://www.youtube.com/feeds/videos.xml?channel_id=${channelIdMatch[1]}`;
      }

      // Handle format: @handle or youtube.com/@handle
      const handleMatch = trimmed.match(/(?:youtube\.com\/)?@([^/?#\s]+)/);
      if (handleMatch) {
        // YouTube doesn't provide RSS by handle directly; return the handle-based URL
        // and let the user know they may need the channel ID.
        // We'll attempt to use the handle format which YouTube supports:
        return `https://www.youtube.com/feeds/videos.xml?user=${handleMatch[1]}`;
      }

      // If it looks like a direct RSS URL already
      if (trimmed.includes('feeds/videos.xml')) {
        return trimmed;
      }

      return null;
    }

    case 'twitter': {
      // Use a public Nitter instance for Twitter RSS
      // Extract username from twitter.com/username or x.com/username or bare username
      const twitterMatch = trimmed.match(/(?:twitter\.com|x\.com)\/([^/?#]+)/);
      const username = twitterMatch ? twitterMatch[1] : trimmed.replace(/^@/, '');

      if (username && !username.includes('/')) {
        // Use nitter.net as the default Nitter instance
        return `https://nitter.net/${username}/rss`;
      }
      return null;
    }

    case 'rss': {
      // Use as-is; validate it looks like a URL
      try {
        const parsed = new URL(trimmed);
        if (['http:', 'https:'].includes(parsed.protocol)) {
          return trimmed;
        }
      } catch {
        // not a valid URL
      }
      return null;
    }

    default:
      return null;
  }
}

/**
 * Build the list of (personId, link) pairs that have a resolvable RSS URL.
 */
export function getPersonRssLinks(
  personId: string,
  links: PlatformLink[]
): Array<{ personId: string; platform: Platform; rssUrl: string }> {
  const result: Array<{ personId: string; platform: Platform; rssUrl: string }> = [];

  for (const link of links) {
    const rssUrl = link.rssUrl ?? resolveRssUrl(link.platform, link.url);
    if (rssUrl) {
      result.push({ personId, platform: link.platform, rssUrl });
    }
  }

  return result;
}

/**
 * Simple deterministic ID from personId + item URL.
 */
export function makeFeedItemId(personId: string, itemUrl: string): string {
  // djb2 hash — good enough for a client-side dedup key
  const str = `${personId}::${itemUrl}`;
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}
