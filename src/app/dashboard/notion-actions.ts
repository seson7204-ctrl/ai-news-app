"use server";

import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { saveArticleToNotion } from "@/lib/notion/save-article";

export type SaveToNotionState =
  | { ok: true; notionPageUrl: string }
  | { ok: false; message: string };

export async function saveToNotionAction(
  articleId: number,
): Promise<SaveToNotionState> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, message: "로그인이 필요합니다." };
  }

  try {
    const [row] = await db
      .select({ article: articles, categoryName: categories.name })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(eq(articles.id, articleId));
    if (!row) {
      return { ok: false, message: "기사를 찾을 수 없습니다." };
    }
    const { article, categoryName } = row;

    // 이미 저장된 기사는 다시 만들지 않는다(중복 저장 방지).
    if (article.notionPageUrl) {
      return { ok: true, notionPageUrl: article.notionPageUrl };
    }

    const notionPageUrl = await saveArticleToNotion({
      title: article.titleKo ?? article.titleOrig,
      titleOrig: article.titleOrig,
      summary: article.summaryKo ?? article.snippet,
      url: article.url,
      source: article.source,
      categoryName,
      publishedAt: article.publishedAt,
    });

    await db
      .update(articles)
      .set({ notionPageUrl })
      .where(eq(articles.id, articleId));
    revalidatePath("/dashboard");
    revalidatePath("/");
    return { ok: true, notionPageUrl };
  } catch (error) {
    console.error("Notion 저장에 실패했습니다.", error);
    return {
      ok: false,
      message: "Notion에 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}
