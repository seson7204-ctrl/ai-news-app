"use server";

import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { articles } from "@/db/schema";

export type DeleteArticleState = { ok: true } | { ok: false; message: string };

export async function deleteArticleAction(
  articleId: number,
): Promise<DeleteArticleState> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, message: "로그인이 필요합니다." };
  }

  try {
    await db.delete(articles).where(eq(articles.id, articleId));
    revalidatePath("/dashboard");
    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    console.error("뉴스 삭제에 실패했습니다.", error);
    return {
      ok: false,
      message: "뉴스를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}
