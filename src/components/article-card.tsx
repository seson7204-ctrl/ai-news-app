import type { Article } from "@/db/schema";
import { DeleteNewsButton } from "./delete-news-button";
import { SaveNewsButton } from "./save-news-button";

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
    <article
      data-article-id={article.id}
      className="group relative flex flex-col rounded-xl border border-emerald-900/10 bg-white p-6 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-emerald-600/40 hover:shadow-lg hover:shadow-emerald-900/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <DeleteNewsButton articleId={article.id} />
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pr-9 text-xs">
        <span className="rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">
          {categoryName ?? "미분류"}
        </span>
        <span className="font-semibold text-slate-900">{article.source}</span>
        <time
          dateTime={date.toISOString()}
          className="tabular-nums text-slate-500"
        >
          {dateFormatter.format(date)}
        </time>
      </div>

      <h2 className="mt-4 text-lg font-bold leading-normal tracking-tight break-keep wrap-break-word text-slate-950 transition-colors group-hover:text-emerald-800">
        {/* after 영역이 카드 전체를 덮어, 카드 어디를 눌러도 원문이 열린다. */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-emerald-600"
        >
          {title}
        </a>
      </h2>
      {article.titleKo ? (
        <p
          lang="en"
          className="mt-2 line-clamp-2 text-[13px] leading-5 text-slate-500"
        >
          {article.titleOrig}
        </p>
      ) : null}

      <div className="flex-1">
        {summary ? (
          <p className="mt-4 text-[15px] leading-7 break-keep wrap-break-word text-slate-700">
            {summary}
          </p>
        ) : null}
      </div>

      <footer className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span
          aria-hidden="true"
          className="text-sm font-semibold text-emerald-700"
        >
          원문 보기{" "}
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none">
            ↗
          </span>
        </span>
        <SaveNewsButton
          articleId={article.id}
          notionPageUrl={article.notionPageUrl}
        />
      </footer>
    </article>
  );
}
