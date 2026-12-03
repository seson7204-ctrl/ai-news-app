import Parser from "rss-parser";
import type { FeedSource } from "./feeds";

export type FeedItem = {
  source: string;
  url: string;
  titleOrig: string;
  publishedAt: Date | null;
  author: string | null;
  // RSS 원문 요약 (한국어 요약이 생기기 전까지 카드에 임시로 표시)
  snippet: string | null;
};

const SNIPPET_MAX_LENGTH = 300;

// RSS(TechCrunch)와 Atom(The Verge)을 모두 처리한다.
const parser = new Parser({
  timeout: 10_000,
  headers: { "User-Agent": "ai-news-collector/0.1" },
});

function toSnippet(text: string | undefined): string | null {
  const cleaned = text?.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  return cleaned.length > SNIPPET_MAX_LENGTH
    ? `${cleaned.slice(0, SNIPPET_MAX_LENGTH).trimEnd()}…`
    : cleaned;
}

export async function fetchFeed(feed: FeedSource): Promise<FeedItem[]> {
  const parsed = await parser.parseURL(feed.url);

  const items: FeedItem[] = [];
  for (const item of parsed.items) {
    const url = item.link?.trim();
    const title = item.title?.trim();
    if (!url || !title) continue;

    const date = item.isoDate ?? item.pubDate;
    const publishedAt = date ? new Date(date) : null;

    items.push({
      source: feed.name,
      url,
      titleOrig: title,
      publishedAt:
        publishedAt && !Number.isNaN(publishedAt.getTime()) ? publishedAt : null,
      author: item.creator?.trim() || item.author?.trim() || null,
      snippet: toSnippet(item.contentSnippet ?? item.summary),
    });
  }
  return items;
}
