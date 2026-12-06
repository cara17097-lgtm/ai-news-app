import { eq, count } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";

export const DEFAULT_CATEGORIES = ["모델/제품", "투자/기업", "규제/정책", "연구", "기타"] as const;

/** 사용자의 카테고리가 하나도 없을 때만 기본 카테고리를 만든다. */
export async function ensureDefaultCategories(userId: string): Promise<void> {
  const [{ n }] = await db
    .select({ n: count() })
    .from(categories)
    .where(eq(categories.userId, userId));
  if (n > 0) return;

  await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES.map((name) => ({ userId, name })))
    .onConflictDoNothing({ target: [categories.userId, categories.name] });
}
