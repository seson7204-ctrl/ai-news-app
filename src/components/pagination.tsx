import Link from "next/link";

type PaginationProps = {
  page: number;
  totalPages: number;
  // 선택된 카테고리. 페이지를 넘겨도 필터가 유지되게 링크에 싣는다.
  categoryId?: number | null;
  // 검색어. 페이지를 넘겨도 검색이 유지되게 링크에 싣는다.
  query?: string;
};

// 현재 페이지 앞뒤로 보여줄 페이지 수
const SIBLINGS = 2;

const itemBase =
  "min-w-9 rounded-full border px-3 py-1.5 text-center text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const itemDefault = `${itemBase} border-emerald-200 bg-white font-medium text-emerald-800 transition-colors hover:bg-emerald-50`;
const itemCurrent = `${itemBase} border-emerald-700 bg-emerald-700 font-semibold text-white`;
const itemDisabled = `${itemBase} border-emerald-100 bg-white font-medium text-emerald-800 opacity-40`;

function hrefFor(page: number, categoryId?: number | null, query?: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (categoryId) params.set("category", String(categoryId));
  if (page !== 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}

// 첫·마지막 페이지는 항상 보여주고, 현재 페이지 앞뒤 SIBLINGS개를 함께 보여준다.
// 보이는 번호끼리 이어지지 않는 자리에만 '…'를 넣는다.
function pageItems(page: number, totalPages: number): (number | "gap")[] {
  const visible = new Set<number>([1, totalPages]);
  for (let n = page - SIBLINGS; n <= page + SIBLINGS; n++) {
    if (n >= 1 && n <= totalPages) visible.add(n);
  }
  const sorted = [...visible].sort((a, b) => a - b);

  const items: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) items.push("gap");
    items.push(n);
  });
  return items;
}

// 이동 가능하면 링크, 아니면 비활성화된 표시를 그린다.
function NavButton({
  label,
  target,
  disabled,
  categoryId,
  query,
}: {
  label: string;
  target: number;
  disabled: boolean;
  categoryId?: number | null;
  query?: string;
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={itemDisabled}>
        {label}
      </span>
    );
  }
  return (
    <Link href={hrefFor(target, categoryId, query)} className={itemDefault}>
      {label}
    </Link>
  );
}

export function Pagination({ page, totalPages, categoryId, query }: PaginationProps) {
  if (totalPages <= 1) return null;

  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  return (
    <nav
      aria-label="페이지 이동"
      className="mt-10 flex flex-wrap items-center justify-center gap-1.5"
    >
      <NavButton label="처음" target={1} disabled={isFirst} categoryId={categoryId} query={query} />
      <NavButton label="이전" target={page - 1} disabled={isFirst} categoryId={categoryId} query={query} />

      {pageItems(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-emerald-900/50">
            …
          </span>
        ) : item === page ? (
          <span key={item} aria-current="page" className={itemCurrent}>
            {item}
          </span>
        ) : (
          <Link key={item} href={hrefFor(item, categoryId, query)} className={itemDefault}>
            {item}
          </Link>
        ),
      )}

      <NavButton label="다음" target={page + 1} disabled={isLast} categoryId={categoryId} query={query} />
      <NavButton label="끝" target={totalPages} disabled={isLast} categoryId={categoryId} query={query} />
    </nav>
  );
}
