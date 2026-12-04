import Link from "next/link";

// 카테고리 바와 같은 줄의 오른쪽 끝에 놓인다.
// 입력창과 '검색' 버튼을 가진 폼. GET 폼이라 Enter 키와 버튼 클릭이 같은 방식으로 동작하고,
// 검색어는 주소의 `q`에 실린다. 선택된 카테고리는 숨은 입력으로 유지하고, 검색하면 1페이지부터 본다.
export function SearchBar({
  query,
  categoryId,
}: {
  query: string;
  categoryId: number | null;
}) {
  return (
    <form
      action="/dashboard"
      role="search"
      className="flex w-full shrink-0 items-center gap-2 md:w-auto"
    >
      {categoryId !== null ? (
        <input type="hidden" name="category" value={categoryId} />
      ) : null}
      <input
        type="search"
        name="q"
        defaultValue={query}
        // 검색어가 바뀌면 입력창을 새로 그려 defaultValue를 다시 반영한다.
        key={query}
        maxLength={100}
        aria-label="뉴스 검색"
        placeholder="키워드로 뉴스 검색"
        className="min-w-0 flex-1 rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200 md:w-56 md:flex-none"
      />
      <button
        type="submit"
        className="rounded-full border border-emerald-700 bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        검색
      </button>
      {query ? (
        <Link
          href={categoryId === null ? "/dashboard" : `/dashboard?category=${categoryId}`}
          className="rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          초기화
        </Link>
      ) : null}
    </form>
  );
}
