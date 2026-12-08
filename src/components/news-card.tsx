import type { Article } from "@/db/schema";
import { NotionSaveButton } from "@/components/notion-save-button";
import { categoryTone } from "@/lib/category-colors";

type NewsCardArticle = Pick<
  Article,
  | "id"
  | "titleKo"
  | "summaryKo"
  | "originalTitle"
  | "originalSummary"
  | "sourceName"
  | "url"
  | "publishedAt"
  | "notionPageId"
> & { categoryName: string | null };

const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });

function formatRelative(date: Date, now: number): string {
  const diffSec = Math.round((date.getTime() - now) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, sec] of units) {
    if (Math.abs(diffSec) >= sec) {
      return rtf.format(Math.round(diffSec / sec), unit);
    }
  }
  return "방금 전";
}

export function NewsCard({
  article,
  now,
}: {
  article: NewsCardArticle;
  now: number;
}) {
  const tone = categoryTone(article.categoryName);

  // 번역 전 기사는 영어 원문을 대신 보여준다.
  const translated = article.titleKo !== null;
  const title = article.titleKo ?? article.originalTitle;
  const summary = article.summaryKo ?? article.originalSummary;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 transition duration-200 ease-out hover:shadow-lg hover:shadow-zinc-900/5 motion-safe:hover:-translate-y-0.5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:shadow-black/40 ${tone.hover}`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`}
      />
      <div className="flex items-center justify-between gap-3">
        <span
          className={`min-w-0 truncate rounded-full px-2.5 py-0.5 text-xs font-medium ${tone.badge}`}
        >
          {article.categoryName ?? "미분류"}
        </span>
        {article.publishedAt && (
          <time
            dateTime={article.publishedAt.toISOString()}
            title={article.publishedAt.toLocaleString("ko-KR", {
              timeZone: "Asia/Seoul",
            })}
            className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400"
          >
            {formatRelative(article.publishedAt, now)}
          </time>
        )}
      </div>

      <h2 className={`mt-4 line-clamp-2 wrap-break-word text-lg font-semibold leading-snug tracking-tight text-zinc-900 transition-colors duration-200 dark:text-zinc-50 ${tone.title}`}>
        {title}
      </h2>
      {summary && (
        <p className="mt-2.5 line-clamp-3 wrap-break-word text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {summary}
        </p>
      )}
      {!translated && (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          번역 대기 · 영어 원문
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 sm:pt-4 dark:border-zinc-800">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {article.sourceName}
          </span>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-zinc-600 hover:text-indigo-600 sm:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
          >
            원문 보기
            <span
              aria-hidden
              className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            >
              ↗
            </span>
            <span className="sr-only"> (새 탭에서 열림)</span>
          </a>
        </div>
        <NotionSaveButton
          articleId={article.id}
          saved={article.notionPageId !== null}
        />
      </div>
    </article>
  );
}
