import { dashboardHref } from "@/components/pagination";
import { CategoryChipLink } from "@/components/category-chip-link";

export type CategoryChip = {
  /** 쿼리스트링 값: 카테고리 id, "none"(미분류), null(전체) */
  value: string | null;
  label: string;
  count: number;
};

export function CategoryBar({
  chips,
  selected,
  query = "",
}: {
  chips: CategoryChip[];
  selected: string | null;
  /** 검색어. 카테고리를 바꿔도 유지한다. */
  query?: string;
}) {
  return (
    // 모바일: 한 줄 가로 스크롤(화면 가장자리까지), sm 이상: 줄바꿈
    <nav
      aria-label="카테고리"
      className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:order-1 sm:mx-0 sm:min-w-0 sm:flex-1 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {chips.map((chip) => (
        <CategoryChipLink
          key={chip.value ?? "all"}
          href={dashboardHref(chip.value, 1, query)}
          label={chip.label}
          count={chip.count}
          active={chip.value === selected}
        />
      ))}
      {/* 카테고리 CRUD(단계 3) 구현 전까지 비활성화 */}
      <button
        type="button"
        disabled
        title="준비 중"
        className="inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-600 hover:border-indigo-500 hover:text-indigo-600 disabled:opacity-60 disabled:hover:border-zinc-300 disabled:hover:text-zinc-600 sm:min-h-0 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
      >
        <span aria-hidden>+</span> 카테고리 추가
      </button>
    </nav>
  );
}
