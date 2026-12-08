import { count } from "drizzle-orm";
import { io } from "next/cache";
import { db } from "@/db";
import { articles } from "@/db/schema";

// DB에 저장된 전체 기사 수를 보여주는 배지 (카테고리·검색 필터와 무관)
export async function NewsCountBadge() {
  // 프리렌더에서 제외한다. 없으면 빌드 중 중단된 조회가 catch에 잡혀 에러로 기록된다.
  await io();

  let total: number;
  try {
    [{ total }] = await db.select({ total: count() }).from(articles);
  } catch (error) {
    console.error("뉴스 개수를 불러오지 못했습니다.", error);
    return null;
  }

  return (
    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
      총 <span className="font-mono">{total.toLocaleString("ko-KR")}</span>개
      뉴스
    </span>
  );
}

export function NewsCountBadgeSkeleton() {
  return (
    <span
      className="h-7 w-24 animate-pulse rounded-full bg-emerald-100"
      aria-hidden="true"
    />
  );
}
