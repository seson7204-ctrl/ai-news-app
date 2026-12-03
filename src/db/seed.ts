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

  await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES.map((name) => ({ name })))
    .onConflictDoNothing({ target: categories.name });

  const rows = await db.select().from(categories);
  console.log(`categories: ${rows.map((r) => r.name).join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
