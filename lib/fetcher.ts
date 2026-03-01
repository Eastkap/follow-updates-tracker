/**
 * SWR fetcher — calls our /api/fetch-feed proxy with the given RSS URL.
 */
export async function fetchFeed(rssUrl: string): Promise<{
  title: string;
  items: Array<{
    title: string;
    url: string;
    summary: string;
    publishedAt: number;
  }>;
}> {
  const res = await fetch(
    `/api/fetch-feed?url=${encodeURIComponent(rssUrl)}`
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }

  return res.json();
}
