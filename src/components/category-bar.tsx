import { asc, count } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { CategoryBarClient } from "./category-bar-client";

async function loadCategories() {
  const [rows, counts] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.id)),
    db
      .select({ categoryId: articles.categoryId, n: count() })
      .from(articles)
      .groupBy(articles.categoryId),
  ]);

  const countById = new Map(counts.map((c) => [c.categoryId, c.n]));
  return {
    total: counts.reduce((sum, c) => sum + c.n, 0),
    items: rows.map((r) => ({
      id: r.id,
      name: r.name,
      count: countById.get(r.id) ?? 0,
    })),
  };
}

// 카테고리 목록과 기사 수를 읽어 칩 바를 그린다. `전체`는 클라이언트 쪽에서 붙인다.
export async function CategoryBar({
  selectedId,
  query = "",
}: {
  selectedId: number | null;
  query?: string;
}) {
  let data;
  try {
    data = await loadCategories();
  } catch (error) {
    console.error("카테고리를 불러오지 못했습니다.", error);
    return (
      <p className="flex-1 text-sm text-red-700">카테고리를 불러오지 못했습니다.</p>
    );
  }

  return (
    <CategoryBarClient
      total={data.total}
      selectedId={selectedId}
      query={query}
      items={data.items}
    />
  );
}
