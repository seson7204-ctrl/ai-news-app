import {
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

// 이 파일은 Neon 프로젝트 `ai-news20261202`의 실제 테이블 구조를 그대로 옮긴 것이다.
// `drizzle/` 마이그레이션(2개)은 DB에 적용된 이력(4개)과 달라서, 이 DB에는
// db:generate / db:migrate / db:push를 실행하지 않는다.

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    // Clerk 사용자 ID. 앱은 단일 사용자용이라 조회 시에는 필터링하지 않는다.
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    slug: text("slug"),
    color: text("color").notNull().default("indigo"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    unique("categories_user_name_unique").on(t.userId, t.name),
    unique("categories_user_slug_unique").on(t.userId, t.slug),
  ],
);

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    source: text("source").notNull(),
    url: text("url").notNull(),
    titleOrig: text("title_orig").notNull(),
    titleKo: text("title_ko"),
    summaryKo: text("summary_ko"),
    // 카테고리가 삭제되면 NULL이 된다(ON DELETE SET NULL).
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    notionPageUrl: text("notion_page_url"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    author: text("author"),
    // RSS 원문 요약. 한국어 요약이 없을 때 대신 보여준다.
    snippet: text("snippet"),
  },
  (t) => [
    unique("articles_user_url_unique").on(t.userId, t.url),
    index("articles_user_published_idx").on(t.userId, t.publishedAt),
  ],
);

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
