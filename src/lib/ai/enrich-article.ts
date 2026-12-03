import { anthropic, ENRICH_MODEL } from "./client";

export const FALLBACK_CATEGORY = "기타";

export type EnrichInput = {
  titleOrig: string;
  snippet: string | null;
};

export type EnrichOutput = {
  titleKo: string;
  summaryKo: string;
  // 입력으로 받은 카테고리 이름 중 하나 (목록 밖이면 FALLBACK_CATEGORY)
  category: string;
};

// 시스템 프롬프트는 호출마다 같게 유지한다. 카테고리는 JSON 스키마 enum으로 강제한다.
const SYSTEM_PROMPT = `당신은 영어 AI 뉴스를 한국어 독자에게 전달하는 편집자입니다.
기사의 영어 제목과 RSS 요약을 받아 다음을 만듭니다.
- titleKo: 자연스러운 한국어 제목. 과장하지 말고 원문 의미를 그대로 옮깁니다.
- summaryKo: 한국어 요약 2~3문장. 입력에 없는 사실은 추가하지 않습니다.
- category: 주어진 카테고리 중 가장 알맞은 하나.
회사명, 제품명, 모델명 같은 고유명사는 원문 표기를 유지합니다.
RSS 요약이 비어 있으면 제목만으로 요약하되 추측하지 않습니다.`;

export async function enrichArticle(
  input: EnrichInput,
  categoryNames: string[],
): Promise<EnrichOutput> {
  const response = await anthropic.messages.create({
    model: ENRICH_MODEL,
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `제목: ${input.titleOrig}\n\nRSS 요약: ${input.snippet ?? "(없음)"}`,
      },
    ],
    output_config: {
      effort: "low",
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            titleKo: { type: "string" },
            summaryKo: { type: "string" },
            category: { type: "string", enum: categoryNames },
          },
          required: ["titleKo", "summaryKo", "category"],
          additionalProperties: false,
        },
      },
    },
  });

  if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") {
    throw new Error(`Claude 응답을 사용할 수 없습니다. (${response.stop_reason})`);
  }

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude 응답에 텍스트가 없습니다.");
  }

  const parsed = JSON.parse(textBlock.text) as Partial<EnrichOutput>;
  const titleKo = parsed.titleKo?.trim();
  const summaryKo = parsed.summaryKo?.trim();
  if (!titleKo || !summaryKo) {
    throw new Error("Claude 응답에 제목 또는 요약이 비어 있습니다.");
  }

  return {
    titleKo,
    summaryKo,
    category:
      parsed.category && categoryNames.includes(parsed.category)
        ? parsed.category
        : FALLBACK_CATEGORY,
  };
}
