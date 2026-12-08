const pulse = "animate-pulse rounded bg-zinc-200 dark:bg-zinc-800";

function CardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between gap-3">
        <div className={`${pulse} h-5 w-20 rounded-full`} />
        <div className={`${pulse} h-4 w-14`} />
      </div>
      <div className={`${pulse} mt-4 h-6 w-full`} />
      <div className={`${pulse} mt-2 h-6 w-2/3`} />
      <div className="mt-3 space-y-2">
        <div className={`${pulse} h-4 w-full`} />
        <div className={`${pulse} h-4 w-full`} />
        <div className={`${pulse} h-4 w-3/4`} />
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className={`${pulse} h-4 w-16`} />
        <div className={`${pulse} h-8 w-24 rounded-lg`} />
      </div>
    </div>
  );
}

/** 실제 화면(헤더 · 카테고리 바 · 카드)과 같은 구조라 로딩이 끝나도 화면이 튀지 않는다. */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-1 flex-col">
      <span className="sr-only">뉴스를 불러오는 중…</span>

      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <span aria-hidden className="text-lg font-semibold tracking-tight">
            AI 뉴스 수집기
          </span>
          <div aria-hidden className="flex items-center gap-3">
            <div className={`${pulse} h-10 w-24 rounded-lg sm:h-9 sm:w-28`} />
            <div className={`${pulse} size-7 rounded-full`} />
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6"
      >
        <div className="flex gap-2 overflow-hidden">
          {[16, 24, 24, 20, 20, 32].map((w, i) => (
            <div
              key={i}
              className={`${pulse} h-11 shrink-0 rounded-full sm:h-[34px]`}
              style={{ width: `${w * 4}px` }}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
