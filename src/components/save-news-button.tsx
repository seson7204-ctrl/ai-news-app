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
        className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        ✓ 저장됨
      </a>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-full border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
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
