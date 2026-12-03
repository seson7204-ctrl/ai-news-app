import { db } from "@/db";
import { articles } from "@/db/schema";
import { enrichPendingArticles } from "@/lib/ai/enrich";
import { fetchFeed, type FeedItem } from "./fetch-feed";
import { FEEDS, MAX_PER_FEED, WINDOW_HOURS } from "./feeds";

export type CollectResult = {
  // 새로 저장된 기사 수
  added: number;
  // 이미 저장된 URL이라 건너뛴 기사 수
  skipped: number;
  // 가져오지 못한 피드 이름
  failedSources: string[];
  // Claude로 번역·요약·분류를 마친 기사 수
  enriched: number;
  // 번역에 실패해 다음 가져오기 때 재시도할 기사 수
  enrichFailed: number;
  // 번역 단계 자체를 시작하지 못함 (API 키 오류, 카테고리 없음 등)
  enrichError: boolean;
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

  // (userId, url) unique 제약으로 URL이 같은 기사는 저장하지 않는다.
  const inserted =
    unique.length === 0
      ? []
      : await db
          .insert(articles)
          .values(unique.map((item) => ({ userId, ...item })))
          .onConflictDoNothing({ target: [articles.userId, articles.url] })
          .returning({ id: articles.id });

  // 새 기사와 이전에 번역하지 못한 기사를 Claude로 처리한다.
  // 번역이 통째로 실패해도 이미 저장된 기사는 그대로 두고 다음 기회에 재시도한다.
  let enriched = 0;
  let enrichFailed = 0;
  let enrichError = false;
  try {
    ({ enriched, failed: enrichFailed } = await enrichPendingArticles());
  } catch (error) {
    console.error("기사 번역·요약을 시작하지 못했습니다.", error);
    enrichError = true;
  }

  return {
    added: inserted.length,
    skipped: unique.length - inserted.length,
    failedSources,
    enriched,
    enrichFailed,
    enrichError,
  };
}
