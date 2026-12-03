import { config } from "dotenv";

config({ path: ".env.local" });

const DEFAULT_CATEGORIES = [
  "모델/연구",
  "기업/투자",
  "제품/서비스",
  "규제/윤리",
  "기타",
];

async function main() {
  // dotenv 로드 이후에 db를 불러와야 NEON_DATABASE_URL을 읽을 수 있다.
  const { db } = await import("./index");
  const { categories } = await import("./schema");

  // categories.user_id는 NOT NULL이다. 시드할 Clerk 사용자 ID를 환경 변수로 받는다.
  const userId = process.env.SEED_USER_ID;
  if (!userId) {
    throw new Error("SEED_USER_ID 환경 변수(Clerk 사용자 ID)가 필요합니다.");
  }

  await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES.map((name) => ({ userId, name })))
    .onConflictDoNothing({ target: [categories.userId, categories.name] });

  const rows = await db.select().from(categories);
  console.log(`categories: ${rows.map((r) => r.name).join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
