import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { and, count, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { AppHeader } from "@/components/app-header";
import { CategoryBar, type CategoryChip } from "@/components/category-bar";
import { NewsCard } from "@/components/news-card";
import { SignInModal } from "@/components/sign-in-modal";

export const metadata: Metadata = { title: "대시보드 · AI 뉴스 수집기" };

const ARTICLE_LIMIT = 100;

// 요청 시각(상대 시간 표시용). 렌더 함수 밖에서 읽는다.
function currentTime() {
  return Date.now();
}

async function Dashboard({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const { userId } = await auth();
  if (!userId) return <SignInModal />;

  const { category } = await searchParams;
  const param = typeof category === "string" ? category : null;

  const [categoryRows, countRows] = await Promise.all([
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
  ]);

  const countById = new Map(countRows.map((r) => [r.categoryId, r.n]));
  const total = countRows.reduce((sum, r) => sum + r.n, 0);

  const chips: CategoryChip[] = [
    { value: null, label: "전체", count: total },
    ...categoryRows.map((c) => ({
      value: String(c.id),
      label: c.name,
      count: countById.get(c.id) ?? 0,
    })),
    { value: "none", label: "미분류", count: countById.get(null) ?? 0 },
  ];

  // 알 수 없는 값은 "전체"로 취급한다.
  const selected = chips.some((c) => c.value === param) ? param : null;

  const categoryFilter =
    selected === null
      ? undefined
      : selected === "none"
        ? isNull(articles.categoryId)
        : eq(articles.categoryId, Number(selected));

  const rows = await db
    .select({
      id: articles.id,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      sourceName: articles.sourceName,
      url: articles.url,
      publishedAt: articles.publishedAt,
      notionPageId: articles.notionPageId,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(eq(articles.userId, userId), categoryFilter))
    .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.fetchedAt))
    .limit(ARTICLE_LIMIT);

  const now = currentTime();

  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        <CategoryBar chips={chips} selected={selected} />

        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center text-sm text-zinc-500 dark:border-zinc-700">
            {total === 0
              ? "아직 가져온 뉴스가 없어요"
              : "이 카테고리에는 뉴스가 없어요"}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <li key={row.id}>
                <NewsCard article={row} now={now} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="h-14 border-b border-zinc-200 dark:border-zinc-800" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <li
              key={i}
              className="h-44 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
            />
          ))}
        </ul>
      </main>
    </>
  );
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
