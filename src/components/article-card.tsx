import type { Article } from "@/db/schema";

type ArticleCardProps = {
  article: Article;
  categoryName: string | null;
};

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

export function ArticleCard({ article, categoryName }: ArticleCardProps) {
  // 번역·요약이 아직 없는 기사는 원문 제목과 RSS 요약으로 대신한다.
  const title = article.titleKo ?? article.titleOrig;
  const summary = article.summaryKo ?? article.snippet;
  const date = article.publishedAt ?? article.createdAt;

  return (
    <article className="flex flex-col rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-emerald-600 px-2.5 py-1 font-semibold text-white">
          {categoryName ?? "미분류"}
        </span>
        <span className="font-medium text-emerald-800">{article.source}</span>
        <span className="text-emerald-900/30">·</span>
        <time dateTime={date.toISOString()} className="text-emerald-900/60">
          {dateFormatter.format(date)}
        </time>
      </div>

      <h2 className="mt-4 text-lg font-bold leading-snug tracking-tight text-emerald-950">
        {title}
      </h2>
      {article.titleKo ? (
        <p className="mt-1.5 text-sm leading-snug text-emerald-900/50">
          {article.titleOrig}
        </p>
      ) : null}

      {summary ? (
        <p className="mt-4 flex-1 text-[15px] leading-7 text-emerald-950/80">
          {summary}
        </p>
      ) : (
        <div className="flex-1" />
      )}

      <footer className="mt-6 flex items-center justify-between gap-3 border-t border-emerald-50 pt-4 text-sm">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-emerald-700 hover:text-emerald-900 hover:underline"
        >
          원문 보기 ↗
        </a>
        {article.notionPageUrl ? (
          <a
            href={article.notionPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            ✓ 저장됨
          </a>
        ) : null}
      </footer>
    </article>
  );
}
