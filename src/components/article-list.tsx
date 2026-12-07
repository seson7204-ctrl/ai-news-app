import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { ArticleCard } from "./article-card";
import { Pagination } from "./pagination";

// 한 페이지에 보여줄 카드 수
export const PAGE_SIZE = 9;

const GRID_CLASS = "grid gap-5 md:grid-cols-2 lg:grid-cols-3";

export async function ArticleList({
  page,
  categoryId = null,
  query = "",
}: {
  page: number;
  categoryId?: number | null;
  query?: string;
}) {
  let rows;
  let totalPages;
  let currentPage;
  try {
    // 검색어는 한국어·영어 제목과 요약, 원문 발췌에서 대소문자 구분 없이 찾는다.
    // LIKE의 와일드카드 문자(% _ \\)는 글자 그대로 찾도록 이스케이프한다.
    const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
    const filter = and(
      categoryId === null ? undefined : eq(articles.categoryId, categoryId),
      query === ""
        ? undefined
        : or(
            ilike(articles.titleKo, pattern),
            ilike(articles.titleOrig, pattern),
            ilike(articles.summaryKo, pattern),
            ilike(articles.snippet, pattern),
          ),
    );
    const [{ total }] = await db
      .select({ total: count() })
      .from(articles)
      .where(filter);
    totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    // 범위를 벗어난 페이지 번호(예: 기사가 줄어든 뒤)는 마지막 페이지로 맞춘다.
    currentPage = Math.min(page, totalPages);

    rows = await db
      .select({ article: articles, categoryName: categories.name })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(filter)
      .orderBy(
        sql`${articles.publishedAt} desc nulls last`,
        desc(articles.createdAt),
        // 발행 시각이 같은 기사도 페이지마다 순서가 흔들리지 않게 한다.
        desc(articles.id),
      )
      .limit(PAGE_SIZE)
      .offset((currentPage - 1) * PAGE_SIZE);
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
        {query !== ""
          ? `‘${query}’에 해당하는 뉴스가 없습니다.`
          : categoryId === null
            ? "아직 수집된 뉴스가 없습니다."
            : "이 카테고리에는 아직 기사가 없습니다."}
      </p>
    );
  }

  return (
    <>
      <div className={GRID_CLASS}>
        {rows.map(({ article, categoryName }) => (
          <ArticleCard
            key={article.id}
            article={article}
            categoryName={categoryName}
          />
        ))}
      </div>
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        categoryId={categoryId}
        query={query}
      />
    </>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div className="flex h-56 flex-col rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
      <div className="h-5 w-20 rounded-full bg-emerald-100" />
      <div className="mt-4 h-5 w-4/5 rounded bg-emerald-100" />
      <div className="mt-2 h-4 w-3/5 rounded bg-emerald-50" />
      <div className="mt-4 space-y-2">
        <div className="h-3.5 rounded bg-emerald-50" />
        <div className="h-3.5 w-11/12 rounded bg-emerald-50" />
      </div>
      <div className="mt-auto h-6 w-24 rounded-full bg-emerald-50" />
    </div>
  );
}

export function ArticleListSkeleton() {
  return (
    <div
      className={`${GRID_CLASS} animate-pulse`}
      role="status"
      aria-busy="true"
      aria-label="뉴스를 불러오는 중"
    >
      {Array.from({ length: PAGE_SIZE }).map((_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}
