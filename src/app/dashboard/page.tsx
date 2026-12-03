import type { Metadata } from "next";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import {
  ArticleList,
  ArticleListSkeleton,
} from "@/components/article-list";

export const metadata: Metadata = {
  title: "대시보드 · AI 뉴스 수집기",
};

export default function DashboardPage() {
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
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-emerald-950">
            오늘의 AI 뉴스
          </h1>
          <p className="mt-1.5 text-sm text-emerald-900/60">
            해외 AI 소식을 한국어 제목과 요약으로 확인하세요.
          </p>
        </div>

        <Suspense fallback={<ArticleListSkeleton />}>
          <ArticleList />
        </Suspense>
      </div>
    </main>
  );
}
