import { XMLParser } from "fast-xml-parser";

export type FeedItem = {
  url: string;
  title: string;
  summary: string | null;
  /** 날짜가 없거나 해석할 수 없으면 null */
  publishedAt: Date | null;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  // 항목·링크는 하나여도 배열로 받는다.
  isArray: (name) => name === "item" || name === "entry" || name === "link",
});

type Node = Record<string, unknown>;

/** 노드에서 텍스트를 꺼낸다. ({ "#text": "..." } 또는 문자열) */
function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (value && typeof value === "object" && "#text" in value) {
    return text((value as Node)["#text"]);
  }
  return "";
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
};

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** HTML 요약을 평문으로: 태그 제거, 엔티티 해석, 공백 정리, 끝의 "[…]" 제거, 길이 제한. */
export function toPlainText(html: string, maxLength = 500): string | null {
  const plain = decodeEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s*\[…\]\s*$/, "")
    .trim();
  if (!plain) return null;
  return plain.length > maxLength ? `${plain.slice(0, maxLength - 1).trimEnd()}…` : plain;
}

function parseDate(value: unknown): Date | null {
  const s = text(value).trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** http(s) 주소만 허용하고, 해시와 추적용 쿼리(utm_*)를 제거한다. */
export function normalizeUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    u.hash = "";
    for (const key of [...u.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return null;
  }
}

function itemLink(links: unknown): string {
  const list = Array.isArray(links) ? links : [links];
  // Atom: <link rel="alternate" href="..."/>, RSS: <link>url</link>
  for (const l of list) {
    if (l && typeof l === "object") {
      const rel = (l as Node)["@_rel"];
      const href = (l as Node)["@_href"];
      if ((rel === undefined || rel === "alternate") && typeof href === "string") return href;
    }
  }
  for (const l of list) {
    const t = text(l).trim();
    if (t) return t;
  }
  return "";
}

/** RSS 2.0 / Atom XML을 같은 모양의 목록으로 바꾼다. 형식이 맞지 않으면 예외를 던진다. */
export function parseFeed(xml: string): FeedItem[] {
  const doc = parser.parse(xml) as Node;
  const rssItems = ((doc.rss as Node | undefined)?.channel as Node | undefined)?.item;
  const atomEntries = (doc.feed as Node | undefined)?.entry;
  const rawItems = (rssItems ?? atomEntries) as Node[] | undefined;
  if (!rawItems) {
    if (doc.rss || doc.feed) return []; // 항목이 하나도 없는 정상 피드
    throw new Error("지원하지 않는 피드 형식");
  }

  const items: FeedItem[] = [];
  for (const raw of rawItems) {
    const url = normalizeUrl(itemLink(raw.link));
    const title = decodeEntities(text(raw.title)).replace(/\s+/g, " ").trim();
    if (!url || !title) continue;

    const summarySource = text(raw.description) || text(raw.summary) || text(raw.content);
    items.push({
      url,
      title,
      summary: summarySource ? toPlainText(summarySource) : null,
      publishedAt: parseDate(raw.pubDate ?? raw.published ?? raw.updated),
    });
  }
  return items;
}
