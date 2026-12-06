"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { createNotionPage } from "@/lib/notion";
import { collectNews, type CollectResult } from "@/lib/rss/collect";
import { translatePending, type TranslateResult } from "@/lib/ai/run";

export type ImportResult =
  | ({ ok: true; ai: TranslateResult | null } & CollectResult)
  | { ok: false; message: string };

export async function importNews(): Promise<ImportResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요해요." };

  let result: CollectResult;
  try {
    result = await collectNews(userId);
  } catch (e) {
    console.error("[rss] 저장 실패:", e);
    return { ok: false, message: "뉴스를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  // 번역·요약·분류. 실패해도 RSS 저장 결과는 유지한다(카드는 영어 원문을 보여준다).
  let ai: TranslateResult | null = null;
  try {
    ai = await translatePending(userId);
  } catch (e) {
    console.error("[ai] 처리 실패:", e);
  }

  revalidatePath("/dashboard");

  if (result.feeds.every((f) => !f.ok) && !ai?.translated) {
    return { ok: false, message: "뉴스를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  return { ok: true, ai, ...result };
}

export type SaveResult = { ok: true } | { ok: false; message: string };

export async function saveToNotion(articleId: number): Promise<SaveResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요해요." };
  if (!Number.isInteger(articleId)) return { ok: false, message: "잘못된 요청이에요." };

  const [row] = await db
    .select({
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
    .where(and(eq(articles.id, articleId), eq(articles.userId, userId)));

  if (!row) return { ok: false, message: "기사를 찾을 수 없어요." };
  if (row.notionPageId) return { ok: true }; // 이미 저장됨

  try {
    const pageId = await createNotionPage({
      title: row.titleKo ?? row.originalTitle,
      summary: row.summaryKo ?? row.originalSummary,
      sourceName: row.sourceName,
      categoryName: row.categoryName,
      publishedAt: row.publishedAt,
      url: row.url,
    });
    await db
      .update(articles)
      .set({ notionPageId: pageId })
      .where(
        and(eq(articles.id, articleId), eq(articles.userId, userId), isNull(articles.notionPageId)),
      );
  } catch (e) {
    console.error("[notion] 저장 실패:", e);
    return { ok: false, message: "노션에 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}
