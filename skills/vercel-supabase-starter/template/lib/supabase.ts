import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function getSupabase(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "缺少環境變數 SUPABASE_URL 或 SUPABASE_PUBLISHABLE_KEY，請參考 .env.example",
    );
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
