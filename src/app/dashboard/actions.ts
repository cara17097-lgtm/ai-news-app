"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { collectNews, type CollectResult } from "@/lib/rss/collect";

export type ImportResult =
  | ({ ok: true } & CollectResult)
  | { ok: false; message: string };

export async function importNews(): Promise<ImportResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요해요." };

  try {
    const result = await collectNews(userId);
    revalidatePath("/dashboard");
    if (result.feeds.every((f) => !f.ok)) {
      return { ok: false, message: "뉴스를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
    return { ok: true, ...result };
  } catch (e) {
    console.error("[rss] 저장 실패:", e);
    return { ok: false, message: "뉴스를 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
