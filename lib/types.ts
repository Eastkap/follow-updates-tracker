export type Platform = 'twitter' | 'github' | 'youtube' | 'rss';

export interface PlatformLink {
  platform: Platform;
  url: string;
  rssUrl?: string;
}

export interface Person {
  id: string;           // nanoid
  name: string;
  avatarUrl?: string;
  links: PlatformLink[];
  createdAt: number;
}

export interface FeedItem {
  id: string;           // hash of (personId + itemUrl)
  personId: string;
  platform: Platform;
  title: string;
  url: string;
  summary?: string;
  publishedAt: number;
  isRead: boolean;
  fetchedAt: number;
}

export interface Filters {
  personId: string | null;
  platform: Platform | null;
  showUnreadOnly: boolean;
}
