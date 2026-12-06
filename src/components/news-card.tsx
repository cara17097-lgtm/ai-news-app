import type { Article } from "@/db/schema";

type NewsCardArticle = Pick<
  Article,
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
  const badge = article.categoryName
    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";

  // 번역 전 기사는 영어 원문을 대신 보여준다.
  const translated = article.titleKo !== null;
  const title = article.titleKo ?? article.originalTitle;
  const summary = article.summaryKo ?? article.originalSummary;

  return (
    <article className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span
          className={`max-w-full truncate rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}
        >
          {article.categoryName ?? "미분류"}
        </span>
        <p className="text-xs text-zinc-500">
          {article.sourceName}
          {article.publishedAt && (
            <>
              {" · "}
              <time
                dateTime={article.publishedAt.toISOString()}
                title={article.publishedAt.toLocaleString("ko-KR", {
                  timeZone: "Asia/Seoul",
                })}
              >
                {formatRelative(article.publishedAt, now)}
              </time>
            </>
          )}
        </p>
      </div>

      <h2 className="mt-3 line-clamp-2 wrap-break-word text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
        {title}
      </h2>
      {summary && (
        <p className="mt-2 line-clamp-3 wrap-break-word text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {summary}
        </p>
      )}
      {!translated && (
        <p className="mt-2 text-xs text-zinc-500">번역 대기 · 영어 원문</p>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-zinc-200 pt-3 sm:pt-4 dark:border-zinc-800">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center text-sm font-medium text-zinc-600 hover:text-indigo-600 sm:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
        >
          원문 보기 ↗<span className="sr-only"> (새 탭에서 열림)</span>
        </a>
        {/* Notion 저장(단계 6) 구현 전까지 비활성화 */}
        <button
          type="button"
          disabled
          title={article.notionPageId ? "저장됨" : "준비 중"}
          className="inline-flex h-10 items-center rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 sm:h-8 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {article.notionPageId ? "저장됨" : "Notion 저장"}
        </button>
      </div>
    </article>
  );
}
