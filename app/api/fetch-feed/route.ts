import { NextRequest, NextResponse } from 'next/server';
import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'FollowUpdatesTracker/1.0',
  },
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  // Validate URL — http/https only
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return NextResponse.json({ error: 'Only http/https URLs are allowed' }, { status: 400 });
  }

  try {
    const feed = await parser.parseURL(url);

    const items = (feed.items ?? []).map((item) => ({
      title: item.title ?? '(no title)',
      url: item.link ?? item.guid ?? '',
      summary: item.contentSnippet ?? item.summary ?? item.content ?? '',
      publishedAt: item.pubDate
        ? new Date(item.pubDate).getTime()
        : item.isoDate
        ? new Date(item.isoDate).getTime()
        : Date.now(),
    }));

    return NextResponse.json(
      { title: feed.title, items },
      {
        headers: {
          'Cache-Control': 's-maxage=300, stale-while-revalidate=60',
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch feed';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
