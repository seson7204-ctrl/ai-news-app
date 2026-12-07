"use client";

import { useState, useTransition } from "react";
import { fetchNewsAction, type FetchNewsState } from "@/app/dashboard/actions";

export function FetchNewsButton() {
  const [isPending, startTransition] = useTransition();
  const [state, setState] = useState<FetchNewsState | null>(null);

  function handleClick() {
    startTransition(async () => {
      setState(await fetchNewsAction());
    });
  }

  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "가져오는 중…" : "뉴스 가져오기"}
      </button>

      {isPending ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-emerald-900/60"
        >
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700"
          />
          새 뉴스를 가져와 번역하는 중입니다…
        </p>
      ) : null}

      {!isPending && state?.ok === false ? (
        <p
          role="alert"
          className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}

      {!isPending && state?.ok ? (
        <div role="status" className="text-sm text-emerald-900/60">
          <p>
            {state.result.added}건 추가됨 (중복 {state.result.skipped}건 제외)
          </p>
          <p>{state.result.enriched}건 번역·요약·분류 완료</p>
          {state.result.enrichError || state.result.enrichFailed > 0 ? (
            <p className="mt-1 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-red-700">
              {state.result.enrichError
                ? "번역·요약을 시작하지 못했습니다."
                : `${state.result.enrichFailed}건 번역에 실패했습니다.`}{" "}
              원문으로 표시되며 다음에 가져올 때 다시 시도합니다.
            </p>
          ) : null}
          {state.result.failedSources.length > 0 ? (
            <p className="mt-1 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-red-700">
              {state.result.failedSources.join(", ")} 피드를 가져오지 못했습니다.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
