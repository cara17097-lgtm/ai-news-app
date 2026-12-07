import { PageLink } from "@/components/page-link";

export function dashboardHref(
  category: string | null,
  page: number,
  query = "",
): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}

/** 현재 페이지 앞뒤로 보여 줄 번호 개수 */
const SIBLINGS = 2;

/**
 * 항상 첫/마지막 페이지와 현재±SIBLINGS를 보여 주고, 번호가 이어지지 않는 곳에만 null(…)을 넣는다.
 * 예) 100페이지 중 50 → 1 … 48 49 50 51 52 … 100,  3 → 1 2 3 4 5 … 100
 */
export function pageList(page: number, totalPages: number): (number | null)[] {
  const wanted = new Set([1, totalPages]);
  for (let n = page - SIBLINGS; n <= page + SIBLINGS; n++) wanted.add(n);
  const nums = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);

  const out: (number | null)[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push(null);
    out.push(n);
  });
  return out;
}

const disabledBtn =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-400 sm:min-h-9 dark:border-zinc-800 dark:text-zinc-600";

/** 이동할 수 없으면(첫/마지막 페이지) 링크 대신 비활성 표시를 보여 준다. */
function NavButton({
  target,
  enabled,
  category,
  query,
  label,
  children,
}: {
  target: number;
  enabled: boolean;
  category: string | null;
  query: string;
  label: string;
  children: string;
}) {
  return enabled ? (
    <PageLink href={dashboardHref(category, target, query)} label={label}>
      {children}
    </PageLink>
  ) : (
    <span aria-disabled="true" aria-label={label} className={disabledBtn}>
      {children}
    </span>
  );
}

export function Pagination({
  page,
  totalPages,
  category,
  query,
}: {
  page: number;
  totalPages: number;
  category: string | null;
  query: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="페이지"
      className="flex flex-wrap items-center justify-center gap-1.5 pt-2 sm:gap-2"
    >
      <NavButton target={1} enabled={page > 1} category={category} query={query} label="첫 페이지">
        처음
      </NavButton>
      <NavButton target={page - 1} enabled={page > 1} category={category} query={query} label="이전 페이지">
        이전
      </NavButton>

      {/* 모바일: 현재 위치만, sm 이상: 페이지 번호 */}
      <span className="px-2 text-sm text-zinc-600 sm:hidden dark:text-zinc-400">
        {page} / {totalPages}
      </span>
      <div className="hidden items-center gap-2 sm:flex">
        {pageList(page, totalPages).map((n, i) =>
          n === null ? (
            <span key={`gap-${i}`} aria-hidden className="px-1 text-zinc-400">
              …
            </span>
          ) : (
            <PageLink
              key={n}
              href={dashboardHref(category, n, query)}
              current={n === page}
              label={`${n}페이지`}
            >
              {n}
            </PageLink>
          ),
        )}
      </div>

      <NavButton
        target={page + 1}
        enabled={page < totalPages}
        category={category} query={query}
        label="다음 페이지"
      >
        다음
      </NavButton>
      <NavButton
        target={totalPages}
        enabled={page < totalPages}
        category={category} query={query}
        label="마지막 페이지"
      >
        끝
      </NavButton>
    </nav>
  );
}
