# 楊梅高中新聞時空膠囊 📰🌸

桃園市立楊梅高級中等學校（楊梅高中／梅高）歷年新聞剪輯的 3D 時空膠囊檔案館。
一年一顆玻璃膠囊排成弧列：**點膠囊 → 紙張飛出攤開並開啟該年清單 → 點紙張 → 在頁面裡看 PDF**。
未來 10 年的膠囊先封存排好，雲端硬碟出現新年份資料夾並同步後會自動啟用。

校訓：愛自己、愛學校、愛國家。

## 功能

- **3D 新聞檔案館**（Three.js）：玻璃時空膠囊弧列、中央梅高校徽紀念碑、運轉中的印刷機、新聞車、報紙堆、散步師生、橘貓／兔子／企鵝、新聞跑馬燈、統計儀表板（總則數／年份數／最新年份）
- **操作**：桌面拖曳旋轉、滾輪縮放；手機單指旋轉、雙指縮放；「回到全景」按鈕；點 3D 膠囊或下方年份條都可以開年份
- **跨年份搜尋**：關鍵字或日期（如 `繁星`、`2025-03`）
- **PDF 檢視**：Google Drive 預覽嵌入，附「在 Drive 開啟」與「下載原檔」備援；圖片剪報直接顯示圖片
- **黃昏／白天切換**、**輕音樂**（Web Audio 合成，無外部音檔）
- **RWD**：手機（≤640px，精簡面板＋底部年份條）、平板（641–1199px）、桌面（≥1200px）；按鈕觸控範圍 ≥44px
- **PWA**：可安裝到手機／桌面主畫面，離線顯示離線頁，剪報資料網路優先、離線用上次快取
- **每日自動同步**：GitHub Actions 每天台灣時間早上 07:03 從 Google Drive 讀取年份資料夾與剪報，更新 `data/archive.json` 並重新部署（需設定 API Key，見下）
- **備援清單模式**：WebGL 或資料載入失敗時，自動改用純清單列出全部剪報，不會卡在載入畫面

> 注意：Three.js 從 CDN 載入、PDF 從 Google Drive 串流，所以**第一次開啟需要網路**。

## 檔案架構

```
ymhs-news-capsule/
├── index.html                        # 首頁（3D 場景＋介面，RWD/PWA 入口）
├── offline.html                      # 離線頁
├── manifest.webmanifest              # PWA 設定（名稱、圖示、主題色）
├── sw.js                             # Service Worker（快取策略，改版請 +1 版本號）
├── README.md                         # 本說明
├── .gitignore
├── assets/
│   └── emblem.jpg                    # 梅高校徽
├── icons/
│   ├── icon-192.png                  # PWA 圖示 192
│   ├── icon-512.png                  # PWA 圖示 512
│   └── maskable-512.png              # PWA 圖示（maskable）
├── data/
│   └── archive.json                  # 剪報清單（已預填 341 則，同步腳本會更新）
├── scripts/
│   └── sync.mjs                      # Drive 同步腳本（Node 20，無相依套件）
└── .github/
    └── workflows/
        └── sync-and-deploy.yml       # 每日同步＋部署 GitHub Pages
```

## 上傳到 GitHub（一步一步）

### 1. 建立倉庫

1. 登入 GitHub，右上角 **＋** → **New repository**。
2. Repository name 填例如 `ymhs-news-capsule`，選 **Public**（GitHub Pages 免費版需要公開倉庫）。
3. 不要勾「Add a README file」，按 **Create repository**。

### 2. 上傳檔案

方法 A（推薦，git 指令，在解壓後的 `ymhs-news-capsule` 資料夾裡執行）：

```bash
git init
git add .
git commit -m "楊梅高中新聞時空膠囊"
git branch -M main
git remote add origin https://github.com/<你的帳號>/ymhs-news-capsule.git
git push -u origin main
```

方法 B（網頁拖放）：在倉庫頁按 **uploading an existing file**，把資料夾**裡面**的所有檔案拖進去，按 **Commit changes**。

> ⚠️ **隱藏資料夾警告**：`.github` 是隱藏資料夾，網頁拖放很容易漏掉它，漏了就沒有每日同步與自動部署。
> 如果上傳後看不到 `.github/workflows/sync-and-deploy.yml`，請補建：
> 倉庫頁 **Add file → Create new file**，檔名欄位直接輸入完整路徑 `.github/workflows/sync-and-deploy.yml`
> （輸入 `/` 會自動變成資料夾），把本包裡該檔內容貼上，按 **Commit changes**。

### 3. 開啟 GitHub Pages（用 Actions 部署）

1. 倉庫頁上方 **Settings** → 左側 **Pages**。
2. **Build and deployment → Source** 選 **GitHub Actions**。

### 4. 開啟 Workflow 寫入權限

1. **Settings** → 左側 **Actions → General**。
2. 拉到 **Workflow permissions**，選 **Read and write permissions**，按 **Save**。
   （每日同步要把更新後的 `data/archive.json` commit 回倉庫，需要寫入權限。）

### 5. 第一次部署

1. 上傳完成後，倉庫頁上方 **Actions** 分頁會自動跑「同步新聞剪報並部署 GitHub Pages」。
2. 也可以手動跑：**Actions** → 左側點 **同步新聞剪報並部署 GitHub Pages** → 右側 **Run workflow** → 綠色 **Run workflow** 按鈕。
3. 跑完出現綠色勾勾後，**Settings → Pages** 會顯示網址，形如 `https://<你的帳號>.github.io/ymhs-news-capsule/`。

## 每日自動同步（選配，需要 Google Drive API Key）

沒設定 Key 也沒關係：網站會用包裡預填的 341 則剪報正常運作，每日排程照跑、但保留舊資料不動。
設定 Key 後，你往雲端硬碟加新年份資料夾或新 PDF，隔天早上就會自動出現在網站上。

### 取得 API Key

1. 到 [Google Cloud Console](https://console.cloud.google.com/) 建立（或選一個）專案。
2. **API 和服務 → 程式庫**，搜尋 **Google Drive API**，按 **啟用**。
3. **API 和服務 → 憑證 → 建立憑證 → API 金鑰**。
4. 點開剛建的金鑰，在 **API 限制** 選「限制金鑰」只勾 **Google Drive API**，儲存。
   （剪報資料夾必須是「知道連結的人可檢視」，API Key 才能讀到公開檔案。）
5. 複製金鑰。

### 把 Key 放進 GitHub

1. 倉庫 **Settings → Secrets and variables → Actions**。
2. **New repository secret**，Name 填 `DRIVE_API_KEY`，Secret 貼上金鑰，按 **Add secret**。
3. 到 **Actions** 手動 **Run workflow** 一次，確認同步步驟 log 出現各年篇數。

> 金鑰只放在 GitHub Secrets，不要寫進任何檔案或 commit 進倉庫。

## 資料格式與未來擴充

`data/archive.json` 由 `scripts/sync.mjs` 產生（也已預填一份真實同步結果）：

```json
{
  "syncedAt": "2026-12-23T01:18:00.000Z",
  "sourceFolderId": "13BCUSDr706Oahv922mA8EaUQfSoAPxsb",
  "emblemDriveId": null,
  "years": [{ "year": 2009, "count": 8 }],
  "clippings": [
    { "year": 2009, "date": "2009-06-06", "title": "梅高管樂班發表會",
      "name": "2009.06.06_梅高管樂班發表會.pdf", "driveId": "…",
      "mimeType": "application/pdf", "webViewLink": "https://…", "size": 123456 }
  ]
}
```

- 雲端硬碟結構：根資料夾下一年一個資料夾（`2009年`、`2010年`…），檔名格式 `日期_主題.pdf`（容忍 `2026.11.8主題.pdf`、`20211018_主題.png` 等變體）。
- 新增年份：直接在雲端硬碟建 `2027年` 資料夾放 PDF，下次同步後該年膠囊自動啟用，未來封存膠囊往後順延，永遠保留未來 10 年。
- 空年份（如 2015 年）顯示「待收錄」，不會編造內容。
- 根資料夾若放 `校徽.jpg`，同步會記錄其 Drive ID（目前頁面使用包內的 `assets/emblem.jpg`）。

## PWA 安裝

- **Android／桌面 Chrome、Edge**：開啟網站後點頁面上的「⬇ 安裝 App」，或瀏覽器選單的「安裝應用程式」。
- **iPhone／iPad Safari**：點下方「分享」→「加入主畫面」→「新增」。
- 安裝後從主畫面開啟為全螢幕 App，離線時顯示離線頁；剪報資料會優先抓最新版。

## 本機預覽

```bash
cd ymhs-news-capsule
python -m http.server 8000
# 瀏覽器開啟 http://localhost:8000
```

（直接用 `file://` 開 `index.html` 會因瀏覽器安全限制讀不到 `data/archive.json`，請用上面的本機伺服器。）

手動同步測試：

```bash
node scripts/sync.mjs            # 沒設 DRIVE_API_KEY 時保留舊資料並正常結束
DRIVE_API_KEY=xxxx node scripts/sync.mjs --strict   # 嚴格模式，失敗回傳錯誤碼
```

## 疑難排解

| 症狀 | 可能原因與處理 |
|---|---|
| Actions 出現紅色叉叉，deploy 步驟失敗 | Pages 還沒啟用或 Source 不是 GitHub Actions。照上面第 3 步設定後，到 Actions 點該次執行 → **Re-run jobs**。 |
| Actions 分頁只有範本、沒有 workflow | `.github` 資料夾沒上傳成功。照上面「隱藏資料夾警告」補建 workflow 檔。 |
| 每日同步沒更新新剪報 | 檢查 `DRIVE_API_KEY` secret 是否設定、Drive API 是否啟用、剪報資料夾是否為「知道連結的人可檢視」；看 Actions 該次 log 的 `[sync]` 訊息。排程時間可能延遲數分鐘；公開倉庫若 60 天無活動，排程會被 GitHub 暫停，手動 Run workflow 一次即可恢復。 |
| commit 回寫失敗／權限錯誤 | Settings → Actions → General → Workflow permissions 要選 **Read and write permissions**。 |
| PDF 預覽空白或被擋 | 該檔案分享權限不是「知道連結的人可檢視」，或瀏覽器擋第三方嵌入。先按「在 Drive 開啟」確認；要讓所有人能預覽，請把資料夾分享改為知道連結可檢視。 |
| 改了程式但網站還是舊版（PWA 快取） | 把 `sw.js` 的 `CACHE_VERSION` +1（例如 `v1`→`v2`）再上傳；或在瀏覽器清除網站資料後重新整理。 |
| 頁面卡在載入／3D 不出來 | 網路擋住 Three.js CDN 或裝置不支援 WebGL；頁面會自動切換清單模式，剪報仍可點開。換網路或更新瀏覽器再試。 |

## 技術備註

- 前端：原生 HTML/CSS/JS＋Three.js（CDN `cdnjs` 0.158.0），無建置步驟。
- 同步：Node 20 內建 `fetch` 呼叫 Drive API v3，無相依套件；同步失敗保留上一份好資料。
- 部署：GitHub Actions 每日排程（台灣時間 07:03）＋push＋手動觸發，排隊執行不互相取消；資料 commit 帶 `[skip ci]` 且忽略 `data/archive.json` 路徑，避免迴圈觸發。
