// Notion 'AI 뉴스 북마크' 데이터베이스에 기사 한 건을 페이지로 만든다.
// NOTION_API_KEY(Integration 토큰)는 서버에서만 읽는다. 이 모듈을 클라이언트에서 import하지 말 것.
// 데이터베이스는 위 Integration에 '연결(Connections)'로 공유되어 있어야 한다.

const NOTION_VERSION = "2022-06-28";

export type NotionArticleInput = {
  title: string;
  titleOrig: string;
  summary: string | null;
  url: string;
  source: string;
  categoryName: string | null;
  publishedAt: Date | null;
};

// Notion rich_text 한 덩어리는 2000자까지만 허용한다.
function richText(value: string) {
  return [{ type: "text", text: { content: value.slice(0, 2000) } }];
}

export async function saveArticleToNotion(
  input: NotionArticleInput,
): Promise<string> {
  const apiKey = process.env.NOTION_API_KEY;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!apiKey || !databaseId) {
    throw new Error("NOTION_API_KEY 또는 NOTION_DATABASE_ID가 설정되지 않았습니다.");
  }

  const properties: Record<string, unknown> = {
    "기사 제목": { title: richText(input.title) },
    링크: { url: input.url },
    출처: { rich_text: richText(input.source) },
    "읽기 상태": { select: { name: "읽을 예정" } },
  };
  if (input.summary) properties["요약"] = { rich_text: richText(input.summary) };
  if (input.categoryName) {
    properties["카테고리"] = { rich_text: richText(input.categoryName) };
  }
  if (input.publishedAt) {
    properties["발행일"] = { date: { start: input.publishedAt.toISOString() } };
  }
  // 한국어 제목을 쓴 경우 영어 원제를 메모에 남긴다.
  if (input.title !== input.titleOrig) {
    properties["메모"] = { rich_text: richText(input.titleOrig) };
  }

  const res = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Notion API ${res.status}: ${await res.text()}`);
  }
  const page = (await res.json()) as { url: string };
  return page.url;
}
