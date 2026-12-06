// Notion 공식 API로 뉴스 1건을 데이터베이스 페이지로 만든다.
// 속성: 제목(title), 요약·출처·카테고리·날짜(text), URL(url)

const NOTION_VERSION = "2022-06-28";

export type NotionArticle = {
  title: string;
  summary: string | null;
  sourceName: string;
  categoryName: string | null;
  publishedAt: Date | null;
  url: string;
};

function text(value: string) {
  // rich_text 한 덩어리는 2000자까지만 허용된다.
  return [{ type: "text", text: { content: value.slice(0, 2000) } }];
}

export async function createNotionPage(a: NotionArticle): Promise<string> {
  const token = process.env.NOTION_API_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) throw new Error("Notion 환경변수가 없어요.");

  const date = a.publishedAt
    ? a.publishedAt.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" })
    : "";

  const res = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties: {
        제목: { title: text(a.title) },
        요약: { rich_text: text(a.summary ?? "") },
        출처: { rich_text: text(a.sourceName) },
        카테고리: { rich_text: text(a.categoryName ?? "미분류") },
        날짜: { rich_text: text(date) },
        URL: { url: a.url },
      },
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    throw new Error(`Notion ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  const page = (await res.json()) as { id: string };
  return page.id;
}
