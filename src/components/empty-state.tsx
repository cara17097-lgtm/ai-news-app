import Link from "next/link";
import { ImportButton } from "@/components/import-button";

const box =
  "flex flex-col items-center rounded-xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700";

/** 기사가 하나도 없을 때 */
export function EmptyState() {
  return (
    <div className={box}>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-10 text-zinc-400 dark:text-zinc-600"
      >
        <path d="M4 5h13a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2V5Z" />
        <path d="M19 9h1a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2" />
        <path d="M8 9h7M8 13h7M8 16h4" />
      </svg>
      <h2 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">
        아직 가져온 뉴스가 없어요
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        뉴스 가져오기를 누르면 TechCrunch와 The Verge의 AI 뉴스를 한국어로
        번역·요약해 모아 드려요.
      </p>
      <div className="mt-5">
        <ImportButton />
      </div>
    </div>
  );
}

/** 검색 결과가 없을 때 */
export function EmptySearch({ query }: { query: string }) {
  return (
    <div className={box}>
      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        &lsquo;{query}&rsquo; 검색 결과가 없어요
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        다른 키워드로 검색하거나 검색을 초기화해 보세요.
      </p>
      <Link
        href="/dashboard"
        className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-9 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        검색 초기화
      </Link>
    </div>
  );
}

/** 선택한 카테고리에 기사가 없을 때 */
export function EmptyCategory() {
  return (
    <div className={box}>
      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        이 카테고리에는 뉴스가 없어요
      </h2>
      <Link
        href="/dashboard"
        className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-9 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        전체 보기
      </Link>
    </div>
  );
}
