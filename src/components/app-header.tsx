import { UserButton } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";
import { ImportButton } from "@/components/import-button";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <h1 className="truncate text-lg font-semibold tracking-tight">
          AI 뉴스 수집기
        </h1>
        <div className="flex shrink-0 items-center gap-3">
          <ImportButton compactOnMobile />
          <ThemeToggle />
          <UserButton />
        </div>
      </div>
    </header>
  );
}
