import Link from "next/link";

export type CategoryChip = {
  /** 쿼리스트링 값: 카테고리 id, "none"(미분류), null(전체) */
  value: string | null;
  label: string;
  count: number;
};

const chipBase =
  "inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
const chipIdle =
  "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800";
const chipActive =
  "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-600 dark:border-indigo-500 dark:bg-indigo-500";

export function CategoryBar({
  chips,
  selected,
}: {
  chips: CategoryChip[];
  selected: string | null;
}) {
  return (
    <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => {
        const active = chip.value === selected;
        return (
          <Link
            key={chip.value ?? "all"}
            href={chip.value ? `/dashboard?category=${chip.value}` : "/dashboard"}
            aria-current={active ? "true" : undefined}
            className={`${chipBase} ${active ? chipActive : chipIdle}`}
          >
            {chip.label}
            <span className="ml-1.5 text-xs opacity-70">{chip.count}</span>
          </Link>
        );
      })}
      {/* 카테고리 CRUD(단계 3) 구현 전까지 비활성화 */}
      <button
        type="button"
        disabled
        title="준비 중"
        className="inline-flex items-center gap-1 rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-600 hover:border-indigo-500 hover:text-indigo-600 disabled:opacity-60 disabled:hover:border-zinc-300 disabled:hover:text-zinc-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
      >
        <span aria-hidden>+</span> 카테고리 추가
      </button>
    </nav>
  );
}
