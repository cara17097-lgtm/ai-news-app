"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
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
