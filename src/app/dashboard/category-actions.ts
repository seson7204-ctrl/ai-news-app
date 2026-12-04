"use server";

import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

export type CategoryActionResult =
  | { ok: true }
  | { ok: false; message: string };

// `기타`는 분류 실패와 카테고리 삭제 시 기사가 모이는 곳이라 수정·삭제할 수 없다.
const PROTECTED_NAME = "기타";
const MAX_NAME_LENGTH = 20;

function normalize(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function validateName(name: string): string | null {
  if (name.length === 0) return "카테고리 이름을 입력해 주세요.";
  if (name.length > MAX_NAME_LENGTH) {
    return `카테고리 이름은 ${MAX_NAME_LENGTH}자 이하로 입력해 주세요.`;
  }
  return null;
}

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/");
}

async function nameTaken(name: string, exceptId?: number): Promise<boolean> {
  const rows = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.name, name));
  return rows.some((row) => row.id !== exceptId);
}

export async function addCategoryAction(
  rawName: string,
): Promise<CategoryActionResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요합니다." };

  const name = normalize(rawName);
  const invalid = validateName(name);
  if (invalid) return { ok: false, message: invalid };

  try {
    if (await nameTaken(name)) {
      return { ok: false, message: "이미 있는 카테고리 이름입니다." };
    }
    await db.insert(categories).values({ userId, name });
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("카테고리를 추가하지 못했습니다.", error);
    return { ok: false, message: "카테고리를 추가하지 못했습니다." };
  }
}

export async function renameCategoryAction(
  id: number,
  rawName: string,
): Promise<CategoryActionResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요합니다." };

  const name = normalize(rawName);
  const invalid = validateName(name);
  if (invalid) return { ok: false, message: invalid };

  try {
    const [current] = await db
      .select({ name: categories.name })
      .from(categories)
      .where(eq(categories.id, id));
    if (!current) return { ok: false, message: "카테고리를 찾을 수 없습니다." };
    if (current.name === PROTECTED_NAME) {
      return { ok: false, message: `'${PROTECTED_NAME}'는 이름을 바꿀 수 없습니다.` };
    }
    if (name === PROTECTED_NAME || (await nameTaken(name, id))) {
      return { ok: false, message: "이미 있는 카테고리 이름입니다." };
    }

    await db.update(categories).set({ name }).where(eq(categories.id, id));
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("카테고리 이름을 바꾸지 못했습니다.", error);
    return { ok: false, message: "카테고리 이름을 바꾸지 못했습니다." };
  }
}

export async function deleteCategoryAction(
  id: number,
): Promise<CategoryActionResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "로그인이 필요합니다." };

  try {
    const [target] = await db
      .select({ name: categories.name })
      .from(categories)
      .where(eq(categories.id, id));
    if (!target) return { ok: false, message: "카테고리를 찾을 수 없습니다." };
    if (target.name === PROTECTED_NAME) {
      return { ok: false, message: `'${PROTECTED_NAME}'는 삭제할 수 없습니다.` };
    }

    const [fallback] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.name, PROTECTED_NAME));

    // 기사 이동과 삭제를 한 번에 처리한다. 기타가 없으면 FK(set null)에 따라 미분류가 된다.
    await db.batch([
      db
        .update(articles)
        .set({ categoryId: fallback?.id ?? null })
        .where(eq(articles.categoryId, id)),
      db.delete(categories).where(eq(categories.id, id)),
    ]);
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("카테고리를 삭제하지 못했습니다.", error);
    return { ok: false, message: "카테고리를 삭제하지 못했습니다." };
  }
}
