# vercel-supabase-starter（Claude Code Skill）

讓 Claude Code 帶著**完全沒有程式基礎**的人，從零做出第一個有資料庫的網站並放上網路：

- 技術棧：TypeScript ＋ Next.js ＋ Supabase（PostgreSQL），部署在 Vercel
- 全程使用免費方案（Vercel Hobby、Supabase Free）
- 預設做一個留言板，也可以換成待辦清單、短網址這類小服務
- 從安裝 Node.js、Git、註冊 GitHub 開始，一步一步帶，每一步標清楚「你做」或「Claude 做」

想先了解整個過程長什麼樣子？看這份白話操作指南：**[從零開始，把你的第一個網站放上網路](https://claude.ai/artifact/LhfFLg7HKf5k4ErnaeqZgH)**

## 需要什麼

- [Claude Code](https://claude.com/claude-code)，建議用桌面版，並連上 Claude in Chrome。Claude 要幫你在瀏覽器上點 Supabase、Vercel 的設定
- 一台 Mac 或 Windows 電腦，其他工具 skill 會帶你裝

## 安裝

在終端機執行：

```bash
git clone https://github.com/enzotseng-ops/vercel-supabase-starter-skill.git
```

```bash
mkdir -p ~/.claude/skills && cp -R vercel-supabase-starter-skill/skills/vercel-supabase-starter ~/.claude/skills/
```

重新開啟 Claude Code 就能用了。

## 使用

在 Claude Code 對 Claude 說，例如：

> 我什麼都沒裝，想做一個有資料庫的網站放上網路，用免費的 Vercel 跟 Supabase

或直接輸入 `/vercel-supabase-starter`。

## 內容

```
skills/vercel-supabase-starter/
├── SKILL.md      完整流程、安全界線、實際踩過的坑
└── template/     驗收過的留言板程式碼（Next.js 16、Supabase、RLS、東京地區）
```

## 安全說明

- 登入帳號、passkey 驗證、把金鑰貼進 Vercel 設定，都由你本人操作，Claude 不會替你輸入。
- 程式碼一律推到你自己的**私人** GitHub repo，推之前會檢查沒有金鑰。
- 免費方案用量到上限會停止服務，不會自動扣款。價格以 [Vercel](https://vercel.com/pricing)、[Supabase](https://supabase.com/pricing) 官網為準。

## 授權

MIT，詳見 [LICENSE](LICENSE)。任何人都可以使用、修改、再發佈，只要保留著作權聲明。
