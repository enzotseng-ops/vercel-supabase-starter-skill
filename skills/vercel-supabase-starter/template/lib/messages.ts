import { z } from "zod";
import { getSupabase } from "@/lib/supabase";

export type Message = {
  id: number;
  name: string;
  content: string;
  created_at: string;
};

export const messageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "請輸入名字")
    .max(50, "名字最多 50 個字"),
  content: z
    .string()
    .trim()
    .min(1, "請輸入留言")
    .max(500, "留言最多 500 個字"),
});

export async function fetchLatestMessages(): Promise<Message[] | null> {
  try {
    const { data, error } = await getSupabase()
      .from("messages")
      .select("id, name, content, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(50);
    if (error) {
      console.error("讀取留言失敗:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("讀取留言失敗:", err);
    return null;
  }
}

export async function insertMessage(input: {
  name: string;
  content: string;
}): Promise<boolean> {
  try {
    const { error } = await getSupabase().from("messages").insert(input);
    if (error) {
      console.error("新增留言失敗:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("新增留言失敗:", err);
    return false;
  }
}
