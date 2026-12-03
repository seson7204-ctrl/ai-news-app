import Anthropic from "@anthropic-ai/sdk";

// 번역·요약·분류는 가벼운 작업이라 Haiku급을 기본으로 쓴다.
// 품질이 부족하면 ANTHROPIC_MODEL 환경 변수로 모델만 바꾸면 된다.
export const ENRICH_MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5";

// ANTHROPIC_API_KEY는 서버에서만 읽는다. (이 모듈을 클라이언트 컴포넌트에서 import하지 말 것)
export const anthropic = new Anthropic();
