# 🏎️ F1 FAMILY 2027 — 2027 F1 家族預測錦標賽 Web App

專為 4 位成員打造的 **Mobile-First 響應式單頁應用程式（SPA）**（全面採用匿名暱稱＋動物／食物頭像或自訂大頭照，並支援無 Gmail 成員由已登入帳號代填），採用零建置模組化 ES Modules + Tailwind CSS 架構，支援 **Cloud Firestore 即時同步** 與 **本機 `localStorage` 自動降級模式**，可直接部署至 GitHub Pages、Vercel 或 Firebase Hosting。

---

## ✨ 核心功能亮點

1. **🏆 總積分排行榜與進階數據 (`Leaderboard`)**
   - 手機 1 欄、電腦 2×2 動態積分卡片，總積分永遠由「已結算分站明細」動態加總。
   - **封王魔術數字 (`🔥 M{n}` / `👑 已封王`)**：`(P2分數 + 剩餘未完賽場數 × 150) - P1分數 + 1`。
   - **F1 TV 雙向名次變動動畫**：比對 `rankHistory`，上升觸發綠色脈衝光框（Overtake Glow）+ `🔼 P{名次}`；下降觸發紅色警示光框（Drop Glow）+ `🔽 P{名次}`。
   - **確定性 LCG 蒙地卡羅模擬（5,000 次）** + **Chart.js 單場期望值分佈直條圖**。
2. **🏁 賽事預測、防呆隨機與自動結算 (`Predict & Settle`)**
   - 完整實作 **2027 全新 10 項計分規則**：P1–P3、頒獎台全中 (+15) / 大滿貫 (+30 不疊加)、P10 靶心制 (+15/+8/+4)、並列最大進步獎 (含 Pit 起跑)、單站最高積分車隊、最快單圈 FL、退賽/首退 (+5/+5 與第 1 圈連環撞)、實體安全車 SC (排除 VSC)、退賽總數 (±1:+3) 與 **🦄 Solo Bonus 獨中獎 (+3，排除擦邊球)**。
   - **沒想法救星**：每欄皆有 `🎲` 隨機按鈕與一鍵填滿/重抽，P1–P3 互不重複、P10/DNF1 自動排除 P1–P3，SC 與退賽數採真實機率權重。
   - **⚡ 一鍵自動帶入官方賽果**：串接 Jolpica F1 API + OpenF1 `/race_control`（嚴格過濾實體 SC，排除 VSC），支援人工微調與賽後解鎖因應 FIA 判罰重算。
3. **🗺️ 互動世界賽程地圖與賽道情報卡 (`Map & Schedule`)**
   - Leaflet.js + CartoDB Dark Matter 深色底圖 + 賽季飛行虛線；可切換「時間軸列表模式」自動置中下一站。
   - **賽道情報卡 Modal**：內建 24 站真實 GPS SVG 賽道向量輪廓、Open-Meteo 16 天內即時週末天氣（週日降雨 ≥ 40% 自動亮出 `🌧️ 雨戰警報` 並附加雨戰預測提醒，超過 16 天自動顯示歷年氣候）、近 10 屆真實歷史數據儀表板與 0 延遲 **📋 賽道戰術與預測建議**。
   - **防熬夜 `.ics` 行事曆匯出**：台灣時間凌晨 00:00–06:00 的賽事自動將提醒設為前一天晚上 21:00，其餘設為開賽前 1 小時。
4. **⚙️ 系統設定與測試工具 (`Settings`)**
   - 支援開季前直接透過 JSON 匯入／編輯 2027 車手名單與賽程表。
   - 內建「🧪 一鍵注入測試預測與模擬賽果」與雙重確認安全重置。

---

## 🚀 本機預覽（無需 Node.js，零白屏）

在專案根目錄啟動任一靜態伺服器即可開啟（預設自動進入 `localStorage` 離線模式）：

```bash
# 使用 Python 3（Windows / macOS / Linux 內建）
python -m http.server 8080
```

打開瀏覽器訪問：
- 主應用程式：`http://localhost:8080/`
- 算分引擎單元測試：`http://localhost:8080/tests/test-runner.html`（若環境有安裝 Node.js 亦可執行 `node tests/scoringEngine.test.js`）

---

## 🔥 Firebase (Cloud Firestore) 連線設定

1. 前往 [Firebase Console](https://console.firebase.google.com/) 建立新專案，並新增一個 **Web 應用程式**。
2. 開啟 **Firestore Database**（建議選擇 `asia-east1` 台灣機房）。
3. 開啟 **Authentication** → Sign-in method → 啟用 **Google 登入**。
4. 填入 Firebase Config（二選一）：
   - **方式 A（檔案設定）**：複製 `config.example.js` 為 `config.js`，填入 `firebaseConfig`。
   - **方式 B（介面設定）**：直接開啟網頁進入「⚙️ 設定」分頁，貼上 `firebaseConfig` JSON 並點擊儲存。
5. 套用安全規則：將專案內的 [`firestore.rules`](./firestore.rules) 內容貼上至 Firebase Console → Firestore Database → **Rules**，並在 `isAuthorizedOperator()` 白名單內填入「**有 Gmail 且會負責登入操作的人（1～4 組皆可）**」後發佈（沒有 Gmail 的成員不需填寫，已登入者可代填全部 4 位成員預測）。

### Firestore 資料結構

```text
seasons/2027/
 ├── config/meta              # 2027 賽程表、車隊與車手名單、成員名單
 ├── meta/rankHistory         # 上一次結算前的排名與奪冠機率（供升降動畫與漲跌幅比對）
 └── races/round_{01..24}     # 每一站獨立文件（actuals, status, predictions）
```

---

## 📦 100% 純靜態前端部署指南

本專案為 **100% 純靜態前端架構**（無需後端伺服器、免建置打包，直接串接免費免金鑰的 Jolpica F1、OpenF1、Open-Meteo 與 Firebase Firestore），直接將專案根目錄推上以下任一靜態託管平台即可：
- **GitHub Pages**：Settings → Pages → 選擇 `main` 分支根目錄即可。
- **Vercel**：匯入 Repo 後直接部署。
- **Firebase Hosting**：執行 `firebase init hosting`（public 設為 `.`）後 `firebase deploy`。
