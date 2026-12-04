import type { Metadata } from "next";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { FetchNewsButton } from "@/components/fetch-news-button";
import {
  ArticleList,
  ArticleListSkeleton,
} from "@/components/article-list";
import { CategoryBar } from "@/components/category-bar";

export const metadata: Metadata = {
  title: "대시보드 · AI 뉴스 수집기",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// searchParams는 요청 시점에 정해지므로 Suspense 안쪽에서 읽는다.
async function DashboardArticles({ searchParams }: { searchParams: SearchParams }) {
  const { page: pageParam, category: categoryParam } = await searchParams;
  const parsed = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam);
  // 숫자가 아니거나 1보다 작은 값은 1페이지로 본다.
  const page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
  const parsedCategory = Number(
    Array.isArray(categoryParam) ? categoryParam[0] : categoryParam,
  );
  // 올바른 카테고리 번호가 아니면 전체 보기로 본다.
  const categoryId =
    Number.isInteger(parsedCategory) && parsedCategory >= 1 ? parsedCategory : null;
  return (
    <>
      <Suspense fallback={<div className="mb-6 h-9" aria-hidden="true" />}>
        <CategoryBar selectedId={categoryId} />
      </Suspense>
      <ArticleList page={page} categoryId={categoryId} />
    </>
  );
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="flex flex-1 flex-col bg-emerald-50/50">
      <header className="sticky top-0 z-10 border-b border-emerald-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-bold text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <span className="size-2.5 rounded-full bg-emerald-500" />
            AI 뉴스 수집기
          </Link>
          <UserButton />
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <div className="mb-8 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-emerald-950">
              오늘의 AI 뉴스
            </h1>
          </div>
          <FetchNewsButton />
        </div>

        <Suspense fallback={<ArticleListSkeleton />}>
          <DashboardArticles searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
