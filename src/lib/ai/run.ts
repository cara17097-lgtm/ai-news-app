import { and, desc, eq, isNull, count, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { ensureDefaultCategories } from "@/lib/categories";
import { CONCURRENCY, MAX_ARTICLES_PER_RUN } from "./config";
import { processArticle } from "./process";

export type TranslateResult = {
  /** 번역·요약이 저장된 기사 수 */
  translated: number;
  /** Claude 처리에 실패한 기사 수 */
  failed: number;
  /** 상한 때문에 이번에 처리하지 못하고 남은 기사 수 */
  pending: number;
};

/**
 * 아직 번역되지 않은(title_ko IS NULL) 기사를 최신순으로 상한만큼 Claude로 처리한다.
 * 실패한 기사는 NULL로 남아 다음 가져오기에서 다시 처리된다.
 */
export async function translatePending(userId: string): Promise<TranslateResult> {
  await ensureDefaultCategories(userId);

  const [cats, batch] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).where(eq(categories.userId, userId)),
    db
      .select({
        id: articles.id,
        title: articles.originalTitle,
        summary: articles.originalSummary,
        sourceName: articles.sourceName,
      })
      .from(articles)
      .where(and(eq(articles.userId, userId), isNull(articles.titleKo)))
      .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.id))
      .limit(MAX_ARTICLES_PER_RUN),
  ]);

  const names = cats.map((c) => c.name);
  const idByName = new Map(cats.map((c) => [c.name, c.id]));

  let translated = 0;
  let failed = 0;
  let next = 0;

  async function worker() {
    while (next < batch.length) {
      const article = batch[next++];
      try {
        const out = await processArticle(article, names);
        await db
          .update(articles)
          .set({
            titleKo: out.titleKo,
            summaryKo: out.summaryKo,
            categoryId: out.category ? (idByName.get(out.category) ?? null) : null,
          })
          .where(and(eq(articles.id, article.id), eq(articles.userId, userId)));
        translated++;
      } catch (e) {
        failed++;
        console.error(`[ai] 기사 ${article.id} 처리 실패:`, e instanceof Error ? e.message : e);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, batch.length) }, worker));

  const [{ n }] = await db
    .select({ n: count() })
    .from(articles)
    .where(and(eq(articles.userId, userId), isNull(articles.titleKo)));

  return { translated, failed, pending: n };
}
