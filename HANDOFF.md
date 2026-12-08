# RO Survivors 私人版 – 交接說明 (給 Codex / 其他協作者)

## 專案
- Repo: mm5566g2551/ro-survivors-github-page；遊戲檔案在 `ro-survivors-frontend-2026-12-02/`
- 部署: push 到 `main` → GitHub Actions "Deploy RO Survivors to GitHub Pages" (pages.yml，僅 `ro-survivors-frontend-2026-12-02/**` 變更觸發；會 grep 檢查 `class RoPlazaNet` 與 `ro-cloud-save-owner-v1`)。Browser QA workflow 已被使用者停用。
- 網址: https://mm5566g2551.github.io/ro-survivors-github-page/
- 僅供自己與朋友遊玩；原作已關閉並授權開源修改。

## 架構重點
- 前端是 Vite 打包後的壓縮檔 `build/main-B5fPZH1M-r147.js`、`build/soul_linker-JI7_ZzFw-r132.js`(職業/技能/天賦)、`build/talents-C3qgea03.js`；沒有原始碼，直接修改壓縮檔(用精確字串替換並先備份)。
- `data-game-mode="standalone"`：使用 `RoPlazaNet`(Supabase Realtime) 取代原作 WebSocket；組隊/合作多數顯示「尚未連接伺服器」。
- 登入/雲端存檔在 `online-lobby.js`：帳號名 → RPC `ro_login_email` → `signInWithPassword`；設定 `window.roAuthenticatedName`，主程式已 patch 讓 `at.current/at.logout`、`pb-name`、`pb-register` 認得它。
- 廣場同步 (`RoPlazaNet`)：channel `ro-plaza-v1`；移動用 **Broadcast** event `mv`(≥150ms)；Presence 只在名稱/外觀改變或每 >20s 才 track。原因：頻繁 presence 會觸發 `ClientPresenceRateLimitReached` 使 channel 被關閉(玩家一下就消失)。
- Service worker `sw.js`：build/* 與 index 用 networkFirst；改版後用 index.html 版本標籤 (`登入版本 2026.12.07-R74`) 確認有載入新版。
- 14 個二轉職業在 `soul_linker` bundle 的陣列 `sc`；結構性檢查全過，但未實戰測試。

## Supabase (專案 loppsqagbgtclziidpnw, ap-northeast-1)
`supabase-backup/` 內含 schema.sql、functions.sql、policies.sql、edge-functions/ro-username-login。
- 不含任何金鑰與玩家資料。前端用的 publishable key 已在 `online-lobby.js`；service role key 絕不可放進 repo。
- 還原順序：建立專案 → schema.sql → functions.sql → policies.sql → 部署 edge function (verify_jwt=false，CORS 僅允許 github.io) → 在 Auth 設定關閉 email 確認(帳號為 `<name>@players.ro-survivor.invalid`)，`raw_user_meta_data.nickname` 為登入名稱。
- GM 座位 = `private_ro.seats.id=1`；`private_ro_rpc('gm.get/gm.put')` 僅此座位可用。目前僅保留帳號 mm5566t2551。
- 玩家資料備份：免費方案無自動備份，需自行在 Dashboard 匯出或用 pg_dump。

## 已知待辦
1. 廣場可見性：R74 後需兩個不同裝置/瀏覽器實測，若仍消失，查 Supabase realtime logs 的 `ClientPresenceRateLimitReached`，並檢查 online-lobby 的 `ro-lobby` channel 是否被重複 `connectOnline`。
2. GM 權限方式尚未決定 (1 標籤 / 2 指令 / 3 僅自己作弊)。
3. `legal.html` 仍沿用原服務條文，可改寫為私人使用聲明。
4. 二轉技能尚需實戰測試。
