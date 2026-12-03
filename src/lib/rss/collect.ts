import { db } from "@/db";
import { articles } from "@/db/schema";
import { fetchFeed, type FeedItem } from "./fetch-feed";
import { FEEDS, MAX_PER_FEED, WINDOW_HOURS } from "./feeds";

export type CollectResult = {
  // 새로 저장된 기사 수
  added: number;
  // 이미 저장된 URL이라 건너뛴 기사 수
  skipped: number;
  // 가져오지 못한 피드 이름
  failedSources: string[];
};

export async function collectNews(userId: string): Promise<CollectResult> {
  const since = Date.now() - WINDOW_HOURS * 60 * 60 * 1000;

  // 한쪽 피드가 실패해도 다른 피드는 저장한다.
  const settled = await Promise.allSettled(FEEDS.map((feed) => fetchFeed(feed)));

  const failedSources: string[] = [];
  const candidates: FeedItem[] = [];

  settled.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(`${FEEDS[i].name} 피드를 가져오지 못했습니다.`, result.reason);
      failedSources.push(FEEDS[i].name);
      return;
    }
    const recent = result.value
      .filter((item) => item.publishedAt && item.publishedAt.getTime() >= since)
      .sort((a, b) => b.publishedAt!.getTime() - a.publishedAt!.getTime())
      .slice(0, MAX_PER_FEED);
    candidates.push(...recent);
  });

  // 같은 URL이 한 번에 여러 번 들어와도 한 건만 남긴다.
  const unique = [...new Map(candidates.map((item) => [item.url, item])).values()];

  if (unique.length === 0) {
    return { added: 0, skipped: 0, failedSources };
  }

  // (userId, url) unique 제약으로 URL이 같은 기사는 저장하지 않는다.
  const inserted = await db
    .insert(articles)
    .values(unique.map((item) => ({ userId, ...item })))
    .onConflictDoNothing({ target: [articles.userId, articles.url] })
    .returning({ id: articles.id });

  return {
    added: inserted.length,
    skipped: unique.length - inserted.length,
    failedSources,
  };
}
