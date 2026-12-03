# 留言板

簡單的留言板練習專案：Next.js（App Router）＋ Supabase Postgres，可部署到 Vercel。
訪客輸入名字與留言後送出，頁面會顯示最新 50 則留言（時間為台北時區）。

## 環境變數

複製 `.env.example` 為 `.env.local` 並填入：

| 名稱 | 說明 |
|---|---|
| `SUPABASE_URL` | Supabase 專案網址 |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable（anon）金鑰 |

只在伺服器端使用，不要加 `NEXT_PUBLIC_` 前綴。

## 資料庫

在 Supabase SQL Editor 執行 `supabase/schema.sql`（建立 `messages` 資料表與 RLS 政策）。

## 開發

```bash
npm install
npm run dev
```

開啟 http://localhost:3000。
