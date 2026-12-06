export type Feed = { name: string; url: string };

// sourceName으로 그대로 저장되는 이름이다.
export const FEEDS: Feed[] = [
  {
    name: "TechCrunch AI",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
  },
  {
    name: "The Verge AI",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  },
];

/** 이 시간 안에 발행된 기사만 가져온다. */
export const WINDOW_MS = 24 * 60 * 60 * 1000;
/** 피드 하나당 최대 처리 건수. */
export const MAX_ITEMS_PER_FEED = 30;
/** 피드 요청 제한 시간과 응답 크기 상한. */
export const FETCH_TIMEOUT_MS = 10_000;
export const MAX_FEED_BYTES = 2 * 1024 * 1024;
