<div align="center">
<a href="https://tigerduck.app/">
  <img width="2000" src="https://github.com/user-attachments/assets/cf6a1d18-a348-4b83-adfd-81c6dc82855f" alt="TigerDuck Banner"/>
</a>
<br>

[![License](https://img.shields.io/github/license/tigerduck-app/tigerduck-web?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-19-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)

[![Website](https://img.shields.io/badge/Website-tigerduck.app-FFCC00?style=for-the-badge)](https://tigerduck.app)

**繁體中文** | [English](README.en.md)
</div>

## 總覽

TigerDuck 的官方網站 [tigerduck.app](https://tigerduck.app)  
介紹 App、提供各平台的下載連結，並公布隱私權政策

### 首頁
- 手機是可以操作的 App 模擬器，點介紹裡的功能名稱就會切換到該畫面
- App 圖示會隨著捲動掉下來，碰到標題、按鈕與卡片會彈開，也能用滑鼠抓起來丟
- 顯示各商店目前的版本

### 下載與貢獻者
- `/download` 提供 App Store、Google Play、F-Droid 與 TestFlight，並依裝置調整順序
- `/contributors` 列出所有專案的貢獻者，可依分工篩選

### 隱私權政策與說明
- iOS、macOS、Android、F-Droid 與網站各有一份隱私權政策，只列出該平台適用的內容
- 刪除帳號與 TigerSync 的說明頁

### 每一頁
- 繁體中文與英文、淺色與深色模式，並支援減少動態效果
- 加上 `?embed=1` 就會隱藏導覽列與頁尾，供 App 內嵌顯示

<br/>

## 開發環境建置

### 需求
- Node.js 22.18 以上（測試直接執行 TypeScript）
- npm

### 啟動
```bash
git clone https://github.com/tigerduck-app/tigerduck-web.git
cd tigerduck-web

npm install
npm run dev          # http://localhost:5173
```

Google Analytics 只在 tigerduck.app 上運作，本機不需要設定 `.env`。

### 指令

| 指令 | 用途 |
|------|------|
| `npm run dev` | 開發伺服器 |
| `npm run typecheck` | 型別檢查 |
| `npm test` | 單元測試 |
| `npm run build` | 型別檢查並建置到 `dist/`，再為每一頁產生自己的 HTML 與 Markdown |
| `npm run preview` | 預覽建置結果 |
| `npm run cf:preview` | 建置後以 Workers 環境預覽，包含 `public/_redirects` 的轉址 |

### 部署
網站是純靜態的單頁應用程式，由 Cloudflare Workers Static Assets 提供，沒有伺服器端程式。  
合併到 `main` 後，Cloudflare 會自動建置並部署；設定在 [`wrangler.jsonc`](wrangler.jsonc)。

## 要改的東西在哪裡

| 內容 | 位置 |
|------|------|
| 網站文案（中、英文） | `src/lib/messages.ts` |
| 隱私權政策 | `src/lib/privacy/zh.ts`、`src/lib/privacy/en.ts` |
| 刪除帳號、TigerSync | `src/lib/deleteAccount.ts`、`src/lib/tigerSync.ts` |
| 商店、GitHub 與聯絡信箱 | `src/lib/constants.ts` |
| 轉址（`/download/apple`、`/feedback`、`/discord` 等） | `public/_redirects` |
| 顏色、間距與字體 | `src/styles/tokens.css` |
| 手機裡的畫面 | [web-simulator](https://github.com/tigerduck-app/web-simulator) |
| App 圖示 | 後端的 `/v4/app-icons` 決定目前的圖示，縮小版放在 `src/assets/app-icons/` |

以下檔案由 GitHub Actions 定期更新，請勿手動修改：

| 檔案 | 更新時間 | 產生方式 |
|------|----------|----------|
| `src/data/versions.json` | 每 6 小時 | `scripts/sync-versions.mjs` |
| `src/data/contributors.json` | 每週一 | `scripts/sync-contributors.mjs` |

## 專案架構

```
tigerduck-web/
├── index.html                 # 進入點：分享資訊、字型、分析與深色模式的初始化
├── public/                    # 轉址規則、分享圖片與第三方授權聲明
├── scripts/                   # 版本與貢獻者的同步腳本、產生各頁 HTML 與 Markdown 的 `prerender.mjs`、單元測試
├── src/
│   ├── App.tsx                # 依網址決定頁面
│   ├── pages/                 # 首頁、下載、貢獻者、隱私權政策、刪除帳號、TigerSync
│   ├── components/
│   │   ├── hero/, sections/   # 首頁的各個區塊
│   │   ├── phone/             # 放置 App 模擬器
│   │   ├── FallingDuck.tsx    # 會掉落的圖示，物理計算在 lib/rigid.ts
│   │   ├── DocPage.tsx        # 政策與說明頁的版面和目錄
│   │   └── liquid-glass/      # 原樣引入的元件庫，用於按鈕的轉場
│   ├── hooks/                 # 語言、主題、路由與內嵌模式
│   ├── lib/                   # 文案、政策、路由與共用邏輯
│   ├── data/                  # 自動產生的版本與貢獻者資料
│   ├── assets/                # 字型與 App 圖示
│   └── styles/                # 設計變數與元件樣式（td-*）
└── wrangler.jsonc             # Cloudflare Workers 設定
```

路徑別名 `@/*` 對應 `src/*`。

## 相關專案

| 專案 | 內容 |
|------|------|
| [tigerduck-app](https://github.com/tigerduck-app/tigerduck-app) | iOS、macOS 與 watchOS App |
| [tigerduck-app-android](https://github.com/tigerduck-app/tigerduck-app-android) | Android 與 Wear OS App |
| [tigerduck-backend](https://github.com/tigerduck-app/tigerduck-backend) | 後端 `api.tigerduck.app` |
| [web-simulator](https://github.com/tigerduck-app/web-simulator) | 首頁手機使用的 App 模擬器 |
| [web-share](https://github.com/tigerduck-app/web-share) | 分享連結頁面 `share.tigerduck.app` |

## 貢獻
歡迎 PR 與 Issue！

送出前請確認
1. `npm run typecheck`、`npm test` 與 `npm run build` 都通過
2. 在桌機與手機寬度（375px）、淺色與深色模式下看過畫面
3. 中文與英文一併更新；政策與說明頁的兩種語言由測試檢查是否對應
4. 以 `feat/your-feature` 或 `fix/your-fix` 命名分支，PR 的目標分支為 `main`
5. 程式碼慣例見 [AGENTS.md](AGENTS.md)

## 授權
本專案採用 [GNU Affero General Public License v3.0](LICENSE) 授權。  
使用的第三方元件與字型見 [`public/third-party-notices.txt`](public/third-party-notices.txt)。
