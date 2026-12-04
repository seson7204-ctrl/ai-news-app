"use client";

import { useState, useTransition } from "react";
import { deleteArticleAction } from "@/app/dashboard/article-actions";

export function DeleteNewsButton({ articleId }: { articleId: number }) {
  const [isPending, startTransition] = useTransition();
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await deleteArticleAction(articleId);
      if (result.ok) setDeleted(true);
      else setError(result.message);
    });
  }

  // 삭제가 끝나면 목록이 갱신되기 전에도 카드가 바로 사라지게 한다.
  if (deleted) {
    return (
      <style>{`[data-article-id="${articleId}"]{display:none}`}</style>
    );
  }

  return (
    <div className="absolute right-3 top-3 flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label="뉴스 삭제"
        className="flex size-8 items-center justify-center rounded-full text-lg leading-none text-emerald-900/60 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "…" : "×"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
