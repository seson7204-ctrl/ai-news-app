"use client";

import { useState, useTransition } from "react";
import { saveToNotionAction } from "@/app/dashboard/notion-actions";

export function SaveNewsButton({
  articleId,
  notionPageUrl,
}: {
  articleId: number;
  notionPageUrl: string | null;
}) {
  const [isPending, startTransition] = useTransition();
  const [savedUrl, setSavedUrl] = useState(notionPageUrl);
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await saveToNotionAction(articleId);
      if (result.ok) setSavedUrl(result.notionPageUrl);
      else setError(result.message);
    });
  }

  if (savedUrl) {
    return (
      <a
        href={savedUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 inline-flex h-9 items-center rounded-lg bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        ✓ 저장됨
      </a>
    );
  }

  return (
    <div className="relative z-10 flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="h-9 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "저장 중…" : "뉴스 저장"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
