# Follow Updates Tracker — MVP Implementation Plan

## Overview

A client-side web app that aggregates updates from tracked people across platforms into a unified feed. No backend required for MVP — all state in localStorage, RSS fetched via a lightweight proxy API route.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) | File-based routing, API routes for RSS proxy, React Server Components |
| Styling | Tailwind CSS v4 | Utility-first, fast iteration |
| Language | TypeScript (strict) | Type safety for data models |
| State | Zustand | Lightweight, localStorage-friendly via `persist` middleware |
| RSS Parsing | `rss-parser` (Node.js, in API route) | Handles RSS/Atom; runs server-side to avoid CORS |
| Data Fetching | SWR | Polling + cache + revalidation without complexity |
| Icons | `lucide-react` | Consistent, tree-shakeable |
| Date Formatting | `date-fns` | Lightweight, reliable |

No database. No auth. No external services.

---

## File Structure

```
/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── api/
│       └── fetch-feed/
│           └── route.ts
│
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── Header.tsx
│   ├── feed/
│   │   ├── FeedList.tsx
│   │   ├── FeedItem.tsx
│   │   └── EmptyState.tsx
│   ├── people/
│   │   ├── AddPersonModal.tsx
│   │   ├── PersonCard.tsx
│   │   └── EditPersonModal.tsx
│   └── ui/
│       ├── Badge.tsx
│       ├── Button.tsx
│       ├── Modal.tsx
│       └── Toggle.tsx
│
├── lib/
│   ├── store.ts
│   ├── fetcher.ts
│   ├── rss.ts
│   └── types.ts
│
├── hooks/
│   ├── useFeed.ts
│   └── useFilters.ts
│
└── public/
```

---

## Data Models (`lib/types.ts`)

```ts
type Platform = 'twitter' | 'github' | 'youtube' | 'rss';

interface PlatformLink {
  platform: Platform;
  url: string;
  rssUrl?: string;
}

interface Person {
  id: string;           // nanoid
  name: string;
  avatarUrl?: string;
  links: PlatformLink[];
  createdAt: number;
}

interface FeedItem {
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
```

---

## Zustand Store (`lib/store.ts`)

Single store with `persist` middleware → `localStorage` key `"fut-store"`.

**State:**
- `people: Person[]`
- `feedItems: FeedItem[]` — capped at 500/person
- `filters: { personId: string | null; platform: Platform | null; showUnreadOnly: boolean }`
- `lastRefreshed: number | null`

**Actions:**
- `addPerson` / `removePerson` / `updatePerson`
- `mergeFeedItems(items)` — upserts by `id`, preserves `isRead`
- `markRead(id)` / `markAllRead(personId?)`
- `setFilter(key, value)`

---

## Platform RSS URL Strategy (`lib/rss.ts`)

| Platform | Input | RSS URL |
|---|---|---|
| GitHub | `github.com/username` | `https://github.com/username.atom` |
| YouTube | `@handle` or channel URL | `https://www.youtube.com/feeds/videos.xml?channel_id=...` |
| Twitter/X | Profile URL | Nitter instance RSS |
| Blog/RSS | RSS URL | Used as-is |

---

## API Route (`app/api/fetch-feed/route.ts`)

**GET** `/api/fetch-feed?url=<encoded-rss-url>`

- Validates URL (http/https only)
- Fetches server-side (bypasses CORS)
- Parses with `rss-parser`
- Returns normalized JSON
- `Cache-Control: s-maxage=300`

---

## Key Components

### `AddPersonModal`
- Name field + per-platform URL fields with placeholder hints
- Resolves RSS URLs on save
- Writes to store, triggers immediate feed refresh

### `FeedList` / `FeedItem`
- Sorted by `publishedAt` desc
- Platform-colored left border
- Click card → marks read; external link opens in new tab
- Relative timestamps via `date-fns/formatDistanceToNow`

### `Sidebar`
- Person list: click to filter feed
- Platform pills
- "Unread only" toggle

---

## Feed Fetching (`hooks/useFeed.ts`)

```ts
useSWR([allRssUrls], fetcher, { refreshInterval: 5 * 60 * 1000 })
```

- Fetches all RSS URLs in parallel via proxy
- Deduplicates by `id = hash(personId + itemUrl)`
- Calls `store.mergeFeedItems()` on success

---

## UI/UX Decisions

- **Layout:** Fixed 240px sidebar + scrollable main feed
- **No auth:** Empty state with prominent "Add your first person" CTA
- **Responsive:** Sidebar collapses to bottom drawer on mobile
- **Dark mode:** Tailwind `dark:` variants + `prefers-color-scheme`

---

## MVP Scope

**In:** Add/edit/remove people, GitHub + YouTube + RSS + Twitter (Nitter) feeds, unified feed, read/unread, filters, manual + 5-min auto refresh, dark mode.

**Out:** Auth, cross-device sync, push notifications, search, import/export.

---

## Implementation Order

1. Scaffold Next.js 15 + Tailwind v4 + TypeScript
2. `lib/types.ts` + `lib/store.ts` (Zustand persist)
3. `app/api/fetch-feed/route.ts` (RSS proxy)
4. `lib/rss.ts` (URL builders per platform)
5. `Header` + `Sidebar` shells
6. `AddPersonModal` + `EditPersonModal`
7. `useFeed` + `useFilters` hooks
8. `FeedList` + `FeedItem` cards
9. Wire filters to sidebar interactions
10. Empty states, skeletons, error handling, dark mode

---

## Dependencies

```json
{
  "dependencies": {
    "next": "^15",
    "react": "^19",
    "react-dom": "^19",
    "zustand": "^5",
    "swr": "^2",
    "rss-parser": "^3",
    "date-fns": "^4",
    "lucide-react": "latest",
    "nanoid": "^5"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^22",
    "@types/react": "^19",
    "tailwindcss": "^4",
    "@tailwindcss/postcss": "^4"
  }
}
```
