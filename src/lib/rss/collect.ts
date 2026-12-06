import { articles } from "@/db/schema";
import { db } from "@/db";
import {
  FEEDS,
  FETCH_TIMEOUT_MS,
  MAX_FEED_BYTES,
  MAX_ITEMS_PER_FEED,
  WINDOW_MS,
  type Feed,
} from "./feeds";
import { parseFeed, type FeedItem } from "./parse";

export type FeedResult = {
  name: string;
  ok: boolean;
  /** 24시간 안에 발행된 기사 수 */
  fetched: number;
  error?: string;
};

export type CollectResult = {
  /** 이번에 새로 저장된 기사 수 */
  added: number;
  /** 발행일을 알 수 없어 건너뛴 기사 수 */
  skippedNoDate: number;
  feeds: FeedResult[];
};

async function fetchFeedXml(feed: Feed): Promise<string> {
  const res = await fetch(feed.url, {
    headers: {
      "User-Agent": "ai-news-collector/0.1",
      Accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const length = Number(res.headers.get("content-length"));
  if (length > MAX_FEED_BYTES) throw new Error("응답이 너무 큼");
  const xml = await res.text();
  if (xml.length > MAX_FEED_BYTES) throw new Error("응답이 너무 큼");
  return xml;
}

function describeError(e: unknown): string {
  if (e instanceof Error) {
    if (e.name === "TimeoutError" || e.name === "AbortError") return "시간 초과";
    if (/^HTTP \d+$/.test(e.message)) return e.message;
    if (e.message === "응답이 너무 큼" || e.message === "지원하지 않는 피드 형식") return e.message;
  }
  return "불러오지 못함";
}

type Collected = { items: FeedItem[]; skippedNoDate: number };

async function loadFeed(feed: Feed, since: Date): Promise<Collected> {
  const parsed = parseFeed(await fetchFeedXml(feed));
  let skippedNoDate = 0;
  const items = parsed
    .filter((item) => {
      if (!item.publishedAt) {
        skippedNoDate++;
        return false;
      }
      return item.publishedAt >= since;
    })
    .sort((a, b) => b.publishedAt!.getTime() - a.publishedAt!.getTime())
    .slice(0, MAX_ITEMS_PER_FEED);
  return { items, skippedNoDate };
}

/** 지난 24시간의 RSS 기사를 읽어 articles에 저장한다. 번역·분류는 하지 않는다. */
export async function collectNews(userId: string): Promise<CollectResult> {
  const since = new Date(Date.now() - WINDOW_MS);

  const settled = await Promise.allSettled(FEEDS.map((f) => loadFeed(f, since)));

  const feeds: FeedResult[] = [];
  const rows: (typeof articles.$inferInsert)[] = [];
  const seen = new Set<string>();
  let skippedNoDate = 0;

  settled.forEach((result, i) => {
    const feed = FEEDS[i];
    if (result.status === "rejected") {
      console.error(`[rss] ${feed.name} 실패:`, result.reason);
      feeds.push({ name: feed.name, ok: false, fetched: 0, error: describeError(result.reason) });
      return;
    }
    skippedNoDate += result.value.skippedNoDate;
    feeds.push({ name: feed.name, ok: true, fetched: result.value.items.length });
    for (const item of result.value.items) {
      if (seen.has(item.url)) continue; // 피드 간 중복
      seen.add(item.url);
      rows.push({
        userId,
        sourceName: feed.name,
        url: item.url,
        originalTitle: item.title,
        originalSummary: item.summary,
        publishedAt: item.publishedAt,
      });
    }
  });

  let added = 0;
  if (rows.length > 0) {
    // (userId, url)이 이미 있으면 건너뛴다. 반환된 행 수가 새로 저장된 기사 수다.
    const inserted = await db
      .insert(articles)
      .values(rows)
      .onConflictDoNothing({ target: [articles.userId, articles.url] })
      .returning({ id: articles.id });
    added = inserted.length;
  }

  return { added, skippedNoDate, feeds };
}
