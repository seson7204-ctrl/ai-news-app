import { SignInButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import {
  ArticleList,
  ArticleListSkeleton,
} from "@/components/article-list";
import { CategoryBar } from "@/components/category-bar";
import { FetchNewsButton } from "@/components/fetch-news-button";

async function HomeContent() {
  const { isAuthenticated } = await auth();

  if (!isAuthenticated) {
    return (
      <main className="flex flex-1 items-center justify-center bg-emerald-50/50 px-6 py-16">
        <section className="w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold tracking-wide text-emerald-700">
            AI NEWS COLLECTOR
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-emerald-950">
            로그인이 필요합니다
          </h1>
          <p className="mt-3 text-emerald-900/70">
            AI 뉴스 수집기를 이용하려면 먼저 로그인해 주세요.
          </p>
          <SignInButton mode="modal">
            <button
              type="button"
              className="mt-8 w-full rounded-lg bg-emerald-700 px-5 py-3 font-medium text-white transition-colors hover:bg-emerald-800"
            >
              로그인
            </button>
          </SignInButton>
        </section>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-emerald-50/50">
      <header className="sticky top-0 z-10 border-b border-emerald-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="flex items-center gap-2 font-bold text-emerald-900">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            AI 뉴스 수집기
          </span>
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
        <Suspense fallback={<div className="mb-6 h-9" aria-hidden="true" />}>
          <CategoryBar selectedId={null} />
        </Suspense>
        <Suspense fallback={<ArticleListSkeleton />}>
          <ArticleList page={1} />
        </Suspense>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-emerald-50/50 px-6 py-16">
          <p className="text-emerald-900/70">로그인 상태를 확인하고 있습니다...</p>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
