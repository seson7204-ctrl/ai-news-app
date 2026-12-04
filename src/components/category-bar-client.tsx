"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  addCategoryAction,
  deleteCategoryAction,
  renameCategoryAction,
  type CategoryActionResult,
} from "@/app/dashboard/category-actions";

type Item = { id: number; name: string; count: number };

type Props = {
  total: number;
  selectedId: number | null;
  // 검색어. 카테고리를 바꿔도 유지한다.
  query: string;
  items: Item[];
};

// `기타`는 수정·삭제할 수 없다. (서버에서도 막는다.)
const PROTECTED_NAME = "기타";

const chipBase =
  "rounded-full border px-4 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const chipDefault = `${chipBase} border-emerald-200 bg-white font-medium text-emerald-800 hover:bg-emerald-50`;
const chipSelected = `${chipBase} border-emerald-700 bg-emerald-700 font-semibold text-white`;
const inputClass =
  "rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200";
const iconButton =
  "flex size-6 items-center justify-center rounded-full border border-emerald-200 bg-white text-xs text-emerald-800 shadow-sm hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600";

function hrefFor(id: number | null, query: string) {
  const params = new URLSearchParams();
  if (id !== null) params.set("category", String(id));
  if (query) params.set("q", query);
  const qs = params.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}

export function CategoryBarClient({ total, selectedId, query, items }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Enter로 저장한 뒤 blur가 한 번 더 저장하지 않게 막는다.
  const submitted = useRef(false);

  function reset() {
    setAdding(false);
    setEditingId(null);
    setDeletingId(null);
  }

  function run(
    task: () => Promise<CategoryActionResult>,
    onDone?: () => void,
  ) {
    setError(null);
    startTransition(async () => {
      const result = await task();
      if (result.ok) {
        reset();
        onDone?.();
        router.refresh();
      } else {
        submitted.current = false;
        setError(result.message);
      }
    });
  }

  function submitAdd(value: string) {
    if (submitted.current || isPending) return;
    if (value.trim() === "") {
      reset();
      return;
    }
    submitted.current = true;
    run(() => addCategoryAction(value));
  }

  function submitRename(id: number, original: string, value: string) {
    if (submitted.current || isPending) return;
    if (value.trim() === "" || value.trim() === original) {
      reset();
      return;
    }
    submitted.current = true;
    run(() => renameCategoryAction(id, value));
  }

  return (
    <div className="min-w-0 flex-1">
      <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
        <Link
          href={hrefFor(null, query)}
          aria-current={selectedId === null ? "true" : undefined}
          className={selectedId === null ? chipSelected : chipDefault}
        >
          전체<span className="ml-1.5 text-xs opacity-70">{total}</span>
        </Link>

        {items.map((item) => {
          const selected = item.id === selectedId;
          const editable = item.name !== PROTECTED_NAME;

          if (editingId === item.id) {
            return (
              <input
                key={item.id}
                autoFocus
                aria-label={`${item.name} 이름 수정`}
                defaultValue={item.name}
                maxLength={20}
                disabled={isPending}
                className={inputClass}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    submitRename(item.id, item.name, e.currentTarget.value);
                  } else if (e.key === "Escape") {
                    submitted.current = true;
                    reset();
                    setError(null);
                  }
                }}
                onBlur={(e) => submitRename(item.id, item.name, e.currentTarget.value)}
              />
            );
          }

          if (deletingId === item.id) {
            return (
              <span
                key={item.id}
                role="alertdialog"
                aria-label={`${item.name} 삭제 확인`}
                className="flex flex-wrap items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-sm text-red-800"
              >
                ‘{item.name}’을(를) 삭제할까요? 기사 {item.count}건은 기타로 이동합니다.
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    run(
                      () => deleteCategoryAction(item.id),
                      () => {
                        if (selected) router.push(hrefFor(null, query));
                      },
                    )
                  }
                  className="rounded-full bg-red-600 px-3 py-0.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  삭제
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setDeletingId(null)}
                  className="rounded-full border border-red-200 bg-white px-3 py-0.5 text-xs font-semibold text-red-800 hover:bg-red-100"
                >
                  취소
                </button>
              </span>
            );
          }

          return (
            <span key={item.id} className="group relative">
              <Link
                href={hrefFor(item.id, query)}
                aria-current={selected ? "true" : undefined}
                className={selected ? chipSelected : chipDefault}
              >
                {item.name}
                <span className="ml-1.5 text-xs opacity-70">{item.count}</span>
              </Link>
              {editable ? (
                <span className="absolute -top-2 -right-1 flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                  <button
                    type="button"
                    aria-label={`${item.name} 이름 수정`}
                    onClick={() => {
                      reset();
                      setError(null);
                      submitted.current = false;
                      setEditingId(item.id);
                    }}
                    className={iconButton}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    aria-label={`${item.name} 삭제`}
                    onClick={() => {
                      reset();
                      setError(null);
                      setDeletingId(item.id);
                    }}
                    className={iconButton}
                  >
                    ✕
                  </button>
                </span>
              ) : null}
            </span>
          );
        })}

        {adding ? (
          <input
            autoFocus
            aria-label="새 카테고리 이름"
            placeholder="카테고리 이름"
            maxLength={20}
            disabled={isPending}
            className={inputClass}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                submitAdd(e.currentTarget.value);
              } else if (e.key === "Escape") {
                submitted.current = true;
                reset();
                setError(null);
              }
            }}
            onBlur={(e) => submitAdd(e.currentTarget.value)}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              reset();
              setError(null);
              submitted.current = false;
              setAdding(true);
            }}
            className="rounded-full border border-dashed border-emerald-300 px-4 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50"
          >
            ＋ 카테고리 추가
          </button>
        )}
      </nav>

      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
