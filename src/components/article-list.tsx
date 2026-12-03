import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { ArticleCard } from "./article-card";

export async function ArticleList() {
  let rows;
  try {
    rows = await db
      .select({ article: articles, categoryName: categories.name })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .orderBy(
        sql`${articles.publishedAt} desc nulls last`,
        desc(articles.createdAt),
      );
  } catch (error) {
    console.error("기사 목록을 불러오지 못했습니다.", error);
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-800">
        뉴스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </p>
    );
  }

  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-emerald-200 bg-white px-6 py-12 text-center text-emerald-900/60">
        아직 수집된 뉴스가 없습니다.
      </p>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {rows.map(({ article, categoryName }) => (
        <ArticleCard
          key={article.id}
          article={article}
          categoryName={categoryName}
        />
      ))}
    </div>
  );
}

export function ArticleListSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2" aria-busy="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-56 animate-pulse rounded-2xl border border-emerald-100 bg-white"
        />
      ))}
    </div>
  );
}
