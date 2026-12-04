"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { collectNews, type CollectResult } from "@/lib/rss/collect";

export type FetchNewsState =
  | { ok: true; result: CollectResult }
  | { ok: false; message: string };

export async function fetchNewsAction(): Promise<FetchNewsState> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, message: "로그인이 필요합니다." };
  }

  try {
    const result = await collectNews(userId);
    revalidatePath("/dashboard");
    revalidatePath("/");
    return { ok: true, result };
  } catch (error) {
    console.error("뉴스 수집에 실패했습니다.", error);
    return {
      ok: false,
      message: "뉴스를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}
