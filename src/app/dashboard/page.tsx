import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { and, count, desc, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { AppHeader } from "@/components/app-header";
import { CategoryBar, type CategoryChip } from "@/components/category-bar";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { EmptyCategory, EmptySearch, EmptyState } from "@/components/empty-state";
import { NewsCard } from "@/components/news-card";
import { dashboardHref, Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/search-form";
import { SignInModal } from "@/components/sign-in-modal";

export const metadata: Metadata = { title: "대시보드 · AI 뉴스 수집기" };

const PAGE_SIZE = 9;

// 요청 시각(상대 시간 표시용). 렌더 함수 밖에서 읽는다.
function currentTime() {
  return Date.now();
}

/** ?category= 값: 없으면 전체, "none"이면 미분류, 숫자면 카테고리 id. 그 외는 잘못된 값. */
type Filter =
  | { kind: "all" }
  | { kind: "none" }
  | { kind: "id"; id: number }
  | { kind: "invalid" };

function parseFilter(param: string | null): Filter {
  if (param === null) return { kind: "all" };
  if (param === "none") return { kind: "none" };
  if (/^\d{1,9}$/.test(param)) return { kind: "id", id: Number(param) };
  return { kind: "invalid" };
}

async function Dashboard({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const { userId } = await auth();
  if (!userId) return <SignInModal />;

  const { category, page: pageParam, q } = await searchParams;
  const query = (typeof q === "string" ? q.trim() : "").slice(0, 100);
  const param = typeof category === "string" ? category : null;
  const filter = parseFilter(param);
  if (filter.kind === "invalid") redirect("/dashboard");

  // ?page= 는 1 이상의 정수만 허용한다. 그 외는 첫 페이지로 돌려보낸다.
  let page = 1;
  if (pageParam !== undefined) {
    if (typeof pageParam !== "string" || !/^[1-9]\d{0,5}$/.test(pageParam)) {
      redirect(dashboardHref(param, 1, query));
    }
    page = Number(pageParam);
  }

  const categoryFilter =
    filter.kind === "none"
      ? isNull(articles.categoryId)
      : filter.kind === "id"
        ? eq(articles.categoryId, filter.id)
        : undefined;

  // 제목·요약(한국어/영어 원문)에서 키워드를 찾는다. LIKE 와일드카드는 이스케이프한다.
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const searchFilter = query
    ? or(
        ilike(articles.titleKo, pattern),
        ilike(articles.summaryKo, pattern),
        ilike(articles.originalTitle, pattern),
        ilike(articles.originalSummary, pattern),
      )
    : undefined;
  const listFilter = and(eq(articles.userId, userId), categoryFilter, searchFilter);

  // 서로 의존하지 않으므로 동시에 조회한다.
  const [categoryRows, countRows, [matched], rows] = await Promise.all([
    db
      .select()
      .from(categories)
      .where(eq(categories.userId, userId))
      .orderBy(categories.createdAt, categories.id),
    db
      .select({ categoryId: articles.categoryId, n: count() })
      .from(articles)
      .where(eq(articles.userId, userId))
      .groupBy(articles.categoryId),
    db.select({ n: count() }).from(articles).where(listFilter),
    db
      .select({
        id: articles.id,
        titleKo: articles.titleKo,
        summaryKo: articles.summaryKo,
        originalTitle: articles.originalTitle,
        originalSummary: articles.originalSummary,
        sourceName: articles.sourceName,
        url: articles.url,
        publishedAt: articles.publishedAt,
        notionPageId: articles.notionPageId,
        categoryName: categories.name,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(listFilter)
      .orderBy(
        sql`${articles.publishedAt} desc nulls last`,
        desc(articles.fetchedAt),
        desc(articles.id), // 페이지 사이에 순서가 흔들리지 않게 하는 마지막 기준
      )
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  // 존재하지 않는(삭제된) 카테고리 id는 전체로 돌려보낸다.
  if (filter.kind === "id" && !categoryRows.some((c) => c.id === filter.id)) {
    redirect("/dashboard");
  }

  const countById = new Map(countRows.map((r) => [r.categoryId, r.n]));
  const total = countRows.reduce((sum, r) => sum + r.n, 0);
  const uncategorized = countById.get(null) ?? 0;
  const selected = param;

  // 선택한 필터에 해당하는 기사 수 → 전체 페이지 수
  const filteredTotal = matched.n;
  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
  // 범위를 넘은 페이지(기사가 줄어든 경우 등)는 마지막 페이지로 보낸다.
  if (page > totalPages) redirect(dashboardHref(param, totalPages, query));

  // 0건인 '전체'·'미분류' 칩은 숨겨 빈 화면에서 칩이 어수선해지지 않게 한다.
  // (선택된 칩은 항상 보인다.)
  const chips: CategoryChip[] = [
    ...(total > 0 ? [{ value: null, label: "전체", count: total }] : []),
    ...categoryRows.map((c) => ({
      value: String(c.id),
      label: c.name,
      count: countById.get(c.id) ?? 0,
    })),
    ...(uncategorized > 0 || filter.kind === "none"
      ? [{ value: "none", label: "미분류", count: uncategorized }]
      : []),
  ];

  const now = currentTime();

  return (
    <>
      <AppHeader />
      {/* 칩을 눌러 이동 중이면(data-link-pending) 목록을 흐리게 한다. */}
      <main className="group/main mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        {/* 모바일: 검색창이 위, sm 이상: 카테고리 바 오른쪽 끝 */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <SearchForm query={query} category={selected} />
          <CategoryBar chips={chips} selected={selected} query={query} />
        </div>

        {/* 가져오는 중(data-importing, 헤더 버튼)이면 카드 목록이 깜빡이며 진행 중임을 알린다. */}
        <div className="transition-opacity group-has-[[data-link-pending]]/main:opacity-50 group-has-[[data-importing]]/page:animate-pulse group-has-[[data-importing]]/page:opacity-60">
          {total === 0 ? (
            <EmptyState />
          ) : filteredTotal === 0 ? (
            query ? <EmptySearch query={query} /> : <EmptyCategory />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((row) => (
                <li key={row.id}>
                  <NewsCard article={row} now={now} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <Pagination page={page} totalPages={totalPages} category={selected} query={query} />
      </main>
    </>
  );
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <div className="group/page flex flex-1 flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={props.searchParams} />
      </Suspense>
      <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        AI 뉴스 수집기 · TechCrunch AI, The Verge AI
      </footer>
    </div>
  );
}
