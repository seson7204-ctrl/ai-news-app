import { SignInButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";

async function HomeContent() {
  const { isAuthenticated } = await auth();

  if (!isAuthenticated) {
    return (
      <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16">
        <section className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold tracking-wide text-blue-700">
            AI NEWS COLLECTOR
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900">
            로그인이 필요합니다
          </h1>
          <p className="mt-3 text-zinc-600">
            AI 뉴스 수집기를 이용하려면 먼저 로그인해 주세요.
          </p>
          <SignInButton mode="modal">
            <button
              type="button"
              className="mt-8 w-full rounded-lg bg-zinc-900 px-5 py-3 font-medium text-white transition-colors hover:bg-zinc-700"
            >
              로그인
            </button>
          </SignInButton>
        </section>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-zinc-50">
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4">
        <span className="font-semibold text-zinc-900">AI 뉴스 수집기</span>
        <UserButton />
      </header>
      <section className="flex flex-1 items-center justify-center px-6 py-16 text-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            로그인되었습니다
          </h1>
          <p className="mt-3 text-zinc-600">
            AI 뉴스 수집 기능을 준비하고 있습니다.
          </p>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16">
          <p className="text-zinc-600">로그인 상태를 확인하고 있습니다...</p>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
