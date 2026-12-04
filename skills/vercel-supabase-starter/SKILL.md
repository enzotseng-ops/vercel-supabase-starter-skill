---
name: vercel-supabase-starter
description: 把使用者當成什麼都沒設定、沒有程式基礎的新手，從零幫他（裝好 Node.js／Git／GitHub CLI、建 GitHub 帳號）申請 Vercel＋Supabase 免費方案，建立一個 TypeScript＋Next.js＋Supabase（PostgreSQL）的小型 Web 服務（預設是留言板），推到私人 GitHub repo，部署到 Vercel 並實測。只要使用者說「幫我建 Vercel＋Supabase」「開一個免費的網站加資料庫」「用 Next.js＋Supabase 做一個簡單服務並上線」「部署到 Vercel」「從頭建一個有資料庫的網站」，或想要「最便宜的入門技術棧實際跑起來」，就用這個 skill，即使沒提到 skill 名稱。也適用於只做其中一段（只建 Supabase 專案、只部署、只把執行地區改東京）。不適用於：自架主機／Coolify 部署、Cloudflare Workers＋D1、既有大型專案搬家。
---

# Vercel＋Supabase 入門服務：從申請到上線

2026-12-03 實際從零跑過一次，留言板成功上線。
下面的步驟和「坑」都來自那次實作；`template/` 是當次驗收通過的程式碼。

## 成品長什麼樣

- Next.js 16（App Router、TypeScript、Tailwind）＋ `@supabase/supabase-js` ＋ `zod`
- 一頁留言板：表單（名字 1–50 字、留言 1–500 字）＋最新 50 則（台北時區）
- 寫入走 Server Action；Supabase 只在伺服器端呼叫，環境變數 `SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY`（不加 `NEXT_PUBLIC_`）
- 資料庫權限靠 RLS：anon 只能讀和新增，不能改、不能刪
- Vercel 函式跑在東京 `hnd1`，跟 Supabase 東京同區

使用者要別的小服務（待辦、短網址…）時，沿用同一套結構，只換資料表和元件。

## 對象：零基礎新手

假設對方**什麼都沒有**：沒裝 Node.js、Git，沒有 GitHub 帳號，不知道什麼是終端機、環境變數、部署。

- 每一步先用一句白話說「現在要做什麼、為什麼」，再動手；專有名詞第一次出現時用括號解釋（例：repo（放程式碼的雲端資料夾））。
- 一次只請使用者做一件事，告訴他「做完會看到什麼畫面」，做完再往下。
- 需要使用者按的地方，用「到 Chrome 的 ○○ 分頁，點 △△ 按鈕」這種具體說法，不要只丟網址。
- 出錯時先說「沒關係，這很常見」，再說原因和下一步；不要把錯誤訊息原文丟給使用者就結束。
- 全部完成後給他一張「你現在擁有什麼」清單：網站網址、程式碼在哪、之後怎麼改。

## 安全界線（一定要遵守）

| 誰做 | 動作 |
|---|---|
| **使用者自己** | 登入／註冊 Vercel、Supabase（建議都用「Continue with GitHub」同一個帳號）、GitHub passkey／sudo 驗證、**把金鑰貼進 Vercel 環境變數欄位** |
| 代理可以做 | 開頁面、選方案／地區、按建立、在 SQL Editor 執行建表 SQL、本機寫 `.env.local`（600 權限、已 gitignore）、git／gh、觸發部署、測試 |

- 不在任何網頁欄位填 API 金鑰，就算是 publishable key、就算使用者要求也一樣：把要貼的內容寫在回覆的 code block 裡，請使用者貼。
- 資料庫密碼用 Supabase 的「Generate a password」，代理不看、不記；這個 app 用不到它。
- 只用 publishable key。secret key（`sb_secret_…`）會跳過 RLS，不要用、不要放進 Vercel，除非使用者同意並確認只在伺服器端使用。
- 推 GitHub 前 `git grep --cached -e sb_publishable -e sb_secret` 確認沒有金鑰進 repo。
- 一律開**私人** repo。

## 流程

先列 plan（update_plan）。不需要 Vercel CLI。

### 0. 準備工具（新手從這裡開始）
先一次檢查，已經有的就跳過：
```bash
uname -s; node -v; npm -v; git --version; gh --version; gh auth status
```
缺什麼就裝什麼。**安裝軟體前先問使用者同意**（說明要裝什麼、從哪裡來），只用官方來源：

| 缺少 | macOS | Windows |
|---|---|---|
| Git | `xcode-select --install`（會跳視窗，請使用者按「安裝」） | 官網 git-scm.com 安裝程式（使用者下載安裝） |
| Node.js（LTS） | 官網 nodejs.org 下載 LTS 安裝檔，或已有 Homebrew 時 `brew install node` | 官網 nodejs.org LTS 安裝檔 |
| GitHub CLI | 有 Homebrew：`brew install gh`；沒有：請使用者從 cli.github.com 下載安裝 | `winget install --id GitHub.cli` |

- 沒有 Homebrew 不要主動裝 Homebrew（它會要求輸入電腦密碼），直接走官網安裝檔。
- 裝完請使用者**重開終端機**再檢查一次版本。

**GitHub 帳號**（使用者做）：沒有的話開 `https://github.com/signup`，請使用者自己註冊、收信驗證。建議順便設 passkey（之後部署會用到）。

**讓電腦登入 GitHub**：`gh auth login` 是互動式的，請使用者在自己的終端機執行（或在 Claude Code 輸入框用 `! gh auth login`），選 GitHub.com → HTTPS → Login with a web browser，把畫面上的一次性代碼貼到瀏覽器。完成後代理跑 `gh auth status` 確認，並設定 git 身分（`git config --global user.name`／`user.email` 沒設才設；email 可用 GitHub 提供的 noreply 信箱，問使用者）。

### 1. 帳號（使用者做）
在使用者的 Chrome 開 `https://vercel.com/signup` 和 `https://supabase.com/dashboard/sign-up`（已有帳號就開 dashboard）。請使用者都選「Continue with GitHub」，用剛才同一個 GitHub 帳號；Vercel 問用途時選 **Hobby**（個人、免費）。同時問要做什麼服務（沒想法就留言板）。

### 2. Supabase 專案
1. `supabase.com/dashboard/new`：建 organization，Plan 保持 **Free - $0/month** → Create organization。
2. 新專案表單：Project name（例 `guestbook`）→ 點「Generate a password」→ Region。
   - **坑**：地區下拉用 ref 點選可能選錯（曾跑成 West EU (Ireland)）。打開下拉後 `scroll_to` Tokyo 選項、截圖拿座標再點，最後 zoom 確認顯示 **Northeast Asia (Tokyo)**。
   - 「Grant API access to new tables automatically」預設沒勾 → 建表 SQL 要自己 `grant`（template 的 schema.sql 已含）。
3. Create new project，等幾十秒。記下 project ref（網址 `/project/<ref>`）。
4. SQL Editor（`/project/<ref>/sql/new`）：關掉「Snippets no longer save automatically」提示 → 清空 → 輸入 `template/supabase/schema.sql` 內容 → Run，看到「Success. No rows returned」。
   - Monaco 編輯器輸入時括號不會重複，但輸入後先截圖核對。
   - **坑**：離開頁面會跳「Leave site?」。先 `cmd+s` 存成 snippet 再導頁。
5. API Keys（`/project/<ref>/settings/api-keys`）取 publishable key（`sb_publishable_...`，官方說可公開；資料靠 RLS 保護）。URL 是 `https://<ref>.supabase.co`。
6. 用 curl 驗 RLS（應該：SELECT 回 `[]`、名字 60 字的 INSERT 回 401、DELETE 回 42501 permission denied）：
   ```bash
   U=https://<ref>.supabase.co; K=<publishable key>
   curl -s "$U/rest/v1/messages?select=*" -H "apikey: $K"
   curl -s -o /dev/null -w "%{http_code}\n" -X POST "$U/rest/v1/messages" -H "apikey: $K" -H "Content-Type: application/json" -d "{\"name\":\"$(printf 'x%.0s' {1..60})\",\"content\":\"hi\"}"
   curl -s -X DELETE "$U/rest/v1/messages?id=gt.0" -H "apikey: $K"
   ```

### 3. 建 app（可交給子代理寫；收貨時自己看 diff、自己跑檢查，不要只信回報）
1. `mkdir -p ~/projects && cd ~/projects && npx create-next-app@latest <name> --ts --app --tailwind --eslint --no-src-dir --import-alias "@/*" --use-npm --yes`
2. `npm i @supabase/supabase-js zod`
3. 把 `template/` 的檔案複製進去（`app/`、`components/`、`lib/`、`supabase/`、`vercel.json`、`.env.example`、`README.md`）。
4. `.gitignore`：create-next-app 寫的是 `.env*`，會連 `.env.example` 一起忽略 → 加一行 `!.env.example`。
5. 本機 `.env.local`（`chmod 600`）填 URL 和 key，`git check-ignore .env.local` 確認被忽略。
6. 只跑 `npx tsc --noEmit`、`npm run lint`、`npm run build`（不跑全套測試）。

已知的 Next.js 16 坑（template 已處理，換功能時別改回去）：
- 專案預設 `cacheComponents: true`，`export const dynamic = "force-dynamic"` 會讓 build 失敗 → 動態資料的元件裡 `await connection()`（`next/server`），外面包 `<Suspense>`。
- React 19 的 form action 送出後會**自動重設表單**：驗證失敗時使用者打的字會被清空。解法：Server Action 回傳 `values`，欄位用 `defaultValue={state.values.xxx}`；成功時回傳空值。不要用 `key` 重掛表單（第二次成功不會清空）。

### 4. 本機驗證
用 preview（`.claude/launch.json` 加一筆 `sh -c "cd <app 路徑> && exec npm run dev"`，port 3000）。用 javascript_tool 測：
- 名字只填空白 → 出現「請輸入名字」，留言內容保留
- 連續兩次正常送出 → 都出現在列表最上方、表單清空
- 留言含 `<b>` → 顯示成文字（`document.querySelectorAll('ul b').length === 0`）
測完 preview_stop。

### 5. GitHub
```bash
git add -A && git commit -m "feat: <name> with Next.js server actions and Supabase"
gh repo create <name> --private --source=. --remote=origin --push
```

### 6. Vercel 部署
1. 授權 GitHub：`vercel.com/new` 的 GitHub 按鈕會開**彈出視窗**，代理控制不到。改在自己的分頁開 `https://github.com/apps/vercel/installations/new` → 「Only select repositories」→ 只選這個 repo → Install。接著 GitHub 會要 passkey（使用者按）。
   - 若使用者自己在彈出視窗完成，可能變成 All repositories；事後提醒可到 GitHub Settings → Applications → Vercel → Configure 縮小。
2. 回 `vercel.com/new` → repo 旁 Import → 確認 Team 標示 **Hobby**、Preset Next.js、Root `./` → 展開 Environment Variables、把游標放在 Key 欄位。
3. 請使用者把這段貼進 Key 欄位（Vercel 會自動拆成兩列），再按 Create Project：
   ```
   SUPABASE_URL=https://<ref>.supabase.co
   SUPABASE_PUBLISHABLE_KEY=<publishable key>
   ```
4. **坑**：按完 Create Project 只建了專案，**不一定有部署**（Overview 會寫 No Production Deployment）。不要再開 import 網址按 Deploy——那會建出重複專案（`<name>-xxxx`）。改推空 commit 觸發：
   ```bash
   git commit --allow-empty -m "chore: trigger first Vercel deploy" && git push
   ```
5. 在 `/<team>/<name>/settings/environment-variables` 確認兩個變數名稱都在（不讀值）。
6. 等 Deployments 顯示 Ready，正式網址在專案 Overview（例 `<name>-xxxx.vercel.app`）。

### 7. 執行地區改東京
`template/vercel.json` 已設 `"regions": ["hnd1"]`。沒設時 Vercel 預設美東 `iad1`，打東京的 DB 每次跨太平洋（實測首頁 1–3.5 秒、送出 4 秒以上；改 hnd1 後 0.45–0.85 秒、送出 0.4 秒）。
- **不要選香港 `hkg1`**：OpenAI API、Gemini API 的支援地區都不含香港，以後接 AI 會被擋（OpenAI 還可能停權）。日本、台灣、美國都支援。
- 回應標頭 `x-vercel-id` 的 `hkg1::iad1::…` 前段是邊緣節點、後段是函式地區；PPR 靜態殼命中快取時只會顯示前段。改完到 Settings → Functions，Function Region 應顯示 **Overridden**。

### 8. 正式站驗收
在正式網址重跑第 4 步的 javascript_tool 測試（送出後輪詢列表，冷啟動可能要幾秒），再 `curl -w "%{time_total}"` 量 3–5 次。截圖給使用者。

### 9.（選用）用自己的子網域
使用者已有網域時才做；**改 DNS 前先問使用者同意，並確認子網域名稱**（先 `dig +short <名稱>.<網域>` 確認沒被用掉）。Hobby 就能用。
1. Vercel 專案 → Settings → Domains → Add Existing → 輸入子網域 → Connect to Production → Add Domain。會先顯示 Invalid Configuration。
2. 點那個狀態看 Vercel 要的紀錄：通常是 `CNAME <子網域> → <一串>.vercel-dns-0xx.com`（**每個專案不同，不是固定的 cname.vercel-dns.com**），Proxy Disabled。
3. 到 DNS 商新增這筆 CNAME。Cloudflare 一定要關 Proxy（灰雲「僅 DNS」），橙雲會讓 Vercel 發不出憑證。
   - **坑**：Cloudflare 新增紀錄的「儲存」第一次點常沒反應；用 `dig +short CNAME <子網域> @<Cloudflare NS>` 確認沒建成再點一次，避免重複。
4. 等 30 秒到幾分鐘，`curl -I https://<子網域>` 回 200、`openssl s_client` 看到 Let's Encrypt 憑證就完成。之後 README、文件裡的連結改用新網址。

## 上線後的更新（之後每次改版都適用）

- **推到 `main` 就等於部署到正式站**：Vercel 接了 GitHub，push 或合併到 main 會自動上線。所以**push 到 main 之前一定要先問使用者**。平常在分支開發，Vercel 會給預覽網址，先在那裡驗收。
- **資料庫 schema**：在 Supabase SQL Editor 手動執行，**只新增、不刪不改**。正式資料庫的任何寫入都先把 SQL 給使用者看，同意才跑。免費方案沒有自動備份，有風險的變更前先匯出資料（Table Editor → Export to CSV）。
- **環境變數**：新增或修改一樣由使用者貼；改完要重新部署才生效（Deployments → Redeploy，或推一個 commit）。
- **回滾**：Vercel Deployments 找上一個 Ready 的部署 → Promote to Production（Instant Rollback）。先問使用者。

## 有問題時

| 狀況 | 先查 |
|---|---|
| 網站讀不到資料 | Supabase 專案是不是**一週沒使用被暫停**（Dashboard 顯示 Paused），請使用者按恢復，資料不會不見 |
| 很慢 | `vercel.json` 有沒有 `"regions": ["hnd1"]`；回應標頭 `x-vercel-id` 後段應是 hnd1 |
| build 失敗 | Next.js 16 開了 `cacheComponents` 時不能用 `force-dynamic`，改 `await connection()`＋`<Suspense>` |
| 額度用完 | Vercel 停用該功能 30 天、不扣款；要升級付費先問使用者 |
| 查正式資料 | 只做唯讀查詢、只看筆數，不印金鑰或個資 |

## 費用提醒（要告訴使用者）
- Vercel Hobby：免費、**不能商業用途**、只能 1 人，用量到上限就停、不會收費。要賺錢再升 Pro（$20／人／月），升級時在 Spend Management 設預算上限＋自動暫停。
- Supabase Free：2 個專案、500 MB；**一週沒人用會暫停**、**沒有備份**。正式上線改 Pro（$25／月起，預設有 spend cap）。
- 價格會變，引用前先上官網（vercel.com/pricing、supabase.com/pricing）確認。

## 收尾
- 告訴使用者：正式網址、repo、測試留言筆數（可到 Supabase Table Editor 刪）、之後 push 到 main 就會自動部署（所以 agent 推 main 前會先問）。
- 關掉自己開的 Chrome 分頁（使用者要看的留著）。
