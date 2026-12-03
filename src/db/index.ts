import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

if (!process.env.NEON_DATABASE_URL) {
  throw new Error("NEON_DATABASE_URL 환경 변수가 설정되지 않았습니다.");
}

const sql = neon(process.env.NEON_DATABASE_URL);

export const db = drizzle(sql);
