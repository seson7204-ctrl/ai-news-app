import { desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { enrichArticle, FALLBACK_CATEGORY } from "./enrich-article";

// 한 번에 동시에 보내는 Claude 요청 수
const CONCURRENCY = 4;
// 한 번의 가져오기에서 처리할 최대 기사 수 (이전 실패분 재시도 포함)
const MAX_PER_RUN = 60;

export type EnrichResult = {
  enriched: number;
  failed: number;
};

// 아직 번역되지 않은 기사(titleKo가 NULL)를 Claude로 처리한다.
// 방금 저장한 기사와 이전에 실패한 기사가 함께 대상이 된다.
export async function enrichPendingArticles(): Promise<EnrichResult> {
  const pending = await db
    .select({
      id: articles.id,
      titleOrig: articles.titleOrig,
      snippet: articles.snippet,
    })
    .from(articles)
    .where(isNull(articles.titleKo))
    .orderBy(desc(articles.publishedAt))
    .limit(MAX_PER_RUN);

  if (pending.length === 0) return { enriched: 0, failed: 0 };

  // 사용자가 수정한 현재 카테고리 목록을 그대로 사용한다.
  const categoryRows = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories);
  if (categoryRows.length === 0) {
    throw new Error("카테고리가 없습니다. 먼저 카테고리를 시드하세요.");
  }
  const categoryIdByName = new Map(categoryRows.map((c) => [c.name, c.id]));
  const categoryNames = categoryRows.map((c) => c.name);

  let enriched = 0;
  let failed = 0;

  for (let i = 0; i < pending.length; i += CONCURRENCY) {
    const chunk = pending.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      chunk.map(async (article) => {
        const out = await enrichArticle(article, categoryNames);
        await db
          .update(articles)
          .set({
            titleKo: out.titleKo,
            summaryKo: out.summaryKo,
            categoryId:
              categoryIdByName.get(out.category) ??
              categoryIdByName.get(FALLBACK_CATEGORY) ??
              null,
          })
          .where(eq(articles.id, article.id));
      }),
    );

    results.forEach((result, j) => {
      if (result.status === "fulfilled") {
        enriched++;
      } else {
        failed++;
        console.error(`기사 ${chunk[j].id} 번역에 실패했습니다.`, result.reason);
      }
    });
  }

  return { enriched, failed };
}
