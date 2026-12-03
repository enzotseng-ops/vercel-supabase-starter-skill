"use server";

import { revalidatePath } from "next/cache";
import { insertMessage, messageSchema } from "@/lib/messages";

export type FormState = {
  error: string | null;
  success: boolean;
  // 失敗時把使用者輸入回傳，避免 React 重設表單後內容消失
  values: { name: string; content: string };
};

const EMPTY_VALUES = { name: "", content: "" };

export async function postMessage(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    content: String(formData.get("content") ?? ""),
  };
  const parsed = messageSchema.safeParse(values);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "輸入的內容有誤",
      success: false,
      values,
    };
  }

  const ok = await insertMessage(parsed.data);
  if (!ok) {
    return { error: "送出失敗，請稍後再試", success: false, values };
  }

  revalidatePath("/");
  return { error: null, success: true, values: EMPTY_VALUES };
}
