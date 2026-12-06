import { UserButton } from "@clerk/nextjs";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <h1 className="text-lg font-semibold tracking-tight">AI 뉴스 수집기</h1>
        <div className="flex items-center gap-3">
          {/* 가져오기 기능(단계 4) 구현 전까지 비활성화 */}
          <button
            type="button"
            disabled
            title="준비 중"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            뉴스 가져오기
          </button>
          <UserButton />
        </div>
      </div>
    </header>
  );
}
