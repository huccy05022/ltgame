# 幸運爬格子抽獎系統 (LtGame)

這是一個基於 React + Vite 開發的互動式爬格子抽獎應用程式。管理者可以在後台設定獎項、機率與客戶名單，使用者則透過爬格子遊戲進行抽獎。

## 📋 目錄

- [專案簡介](#專案簡介)
- [功能特色](#功能特色)
- [環境需求](#環境需求)
- [安裝與執行](#安裝與執行)
- [使用說明](#使用說明)
  - [後台管理](#1-後台管理系統)
  - [Google Sheets 串接設定](#2-google-sheets-串接設定)
  - [前台抽獎](#3-前台抽獎)
- [專案結構](#專案結構)

## 📖 專案簡介

本系統提供了一個前後端分離的抽獎體驗（前端 React，資料邏輯包含本地儲存與 Google Sheets 整合）。
主要包含前台遊戲頁面 (`/`) 與後台管理系統 (`/admin`)。

## ✨ 功能特色

### 🎮 前台遊戲 (User)
- **動態爬格子**：根據獎項數量自動生成對應的爬梯路徑。
- **可愛動畫**：內建白色可愛小貓跑步動畫，隨路徑方向自動轉向。
- **防止重疊**：優化的 UI 設計，確保獎項名稱顯示不重疊、不被遮擋。
- **即時回饋**：抽獎結果即時彈窗顯示，並可查看剩餘抽獎次數。

### ⚙️ 後台管理 (Admin)
- **活動管理**：可新增、刪除多個抽獎活動。
- **獎項設定**：
  - **即時編輯**：直接在列表中修改名稱、數量與機率。
  - **自動驗證**：系統自動計算機率總和是否為 100% (1.0)。
- **客戶管理**：設定特定客戶 ID 與訂單編號的剩餘抽獎次數。

## 🛠 環境需求

請確保您的電腦已安裝以下軟體：

- [Node.js](https://nodejs.org/) (建議 v18 或以上版本)
- npm (通常隨 Node.js 一起安裝)

## 🚀 安裝與執行

請依照以下步驟在您的本機環境執行此專案：

### 1. 複製專案

將專案下載到您的電腦中：

```bash
# 如果是從 git 取下
git clone <repository-url>
cd ltgame
# 如果是直接解壓縮
cd ltgame
```

### 2. 安裝相依套件

使用 npm 安裝所需套件：

```bash
npm install
```

### 3. 啟動開發伺服器

執行以下指令開啟開發環境：

```bash
npm run dev
```

啟動後，瀏覽器通常會自動開啟 `http://localhost:5173/`。

---

## 📖 使用說明

### 1. 後台管理系統

請在瀏覽器網址後方加上 `/admin` 進入後台（例如：`http://localhost:5173/admin`）。

#### **A. 活動列表管理**
- **新增活動**：輸入名稱後點擊「建立新活動」。
- **切換活動**：點擊列表中的活動名稱，可設為「前台顯示中」或是進行編輯。
- **設定 Google Sheet**：在編輯區填入您的 GAS Web App URL，以便將抽獎結果寫入試算表。

#### **B. 獎項設定**
- **新增獎項**：填寫名稱、數量與機率（0.1 = 10%）。
- **編輯獎項**：直接點擊表格中的文字即可修改。
- **機率驗證**：系統會提示目前的總機率是否為 1.0，以及獎項數量是否合適（3~10個）。

#### **C. 客戶名單**
- **新增權限**：輸入「客戶編號」與「訂單號碼」，並設定該客戶在當前活動的「抽獎次數」。
- **管理員測試帳號**：預設有一組 `ADMIN` / `ADMIN` 可供測試，次數為 999。

### 2. Google Sheets 串接設定

若您希望抽獎結果能自動記錄到 Google Sheets，請按照以下步驟部署 Google Apps Script：

1. 建立一個新的 Google Sheet。
2. 點擊 **擴充功能 (Extensions)** > **Apps Script**。
3. 貼上以下程式碼：

```javascript
function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var params = e.parameter;
  
  // 取得參數
  var customerId = params.customerId || 'Unknown';
  var orderNumber = params.orderNumber || 'Unknown';
  var prizeName = params.prizeName || 'Unknown';
  var campaignName = params.campaignName || 'Unknown'; // 新增活動名稱
  var timestamp = new Date();
  
  // 寫入一行資料
  sheet.appendRow([timestamp, customerId, orderNumber, campaignName, prizeName]);
  
  // 回傳成功訊息 (JSON)
  var output = JSON.stringify({ status: 'success', message: 'Logged' });
  return ContentService.createTextOutput(output).setMimeType(ContentService.MimeType.JSON);
}
```

4. 點擊 **部署 (Deploy)** > **新增部署 (New deployment)**。
5. 設定如下：
   - **類型**: 網頁應用程式 (Web app)
   - **說明**: Log Service
   - **執行身分 (Execute as)**: **我 (Me)**  <-- 重要！
   - **存取權限 (Who has access)**: **任何人 (Anyone)** <-- 重要！
6. 複製生成的 **Web App URL**，貼回 LtGame 後台的「Google Sheet URL」欄位。

### 3. 前台抽獎

1. 回到首頁 `http://localhost:5173/`。
2. 輸入您在後台設定的 **客戶編號** 與 **訂單號碼** (例如 `ADMIN` / `ADMIN`)。
3. 點擊「開始抽獎」。
4. 選擇任意一個起點，觀看小貓爬格子動畫。
5. 結果揭曉！

## 🌐 部署至 GitHub Pages

本專案已設定 GitHub Actions 自動部署流程。

### 1. 啟用 GitHub Pages
1.  將專案推送到 GitHub。
2.  進入 Repository 的 **Settings** > **Pages**。
3.  在 **Build and deployment** > **Source** 選擇 **GitHub Actions**。

### 2. 自動部署
-   每次推送到 `main` 分支時，GitHub Actions 會自動建置並部署。
-   部署完成後，您的網站將可在 `https://<您的帳號>.github.io/<專案名稱>/` 存取。
-   **注意**：由於使用 `HashRouter`，網址會自動轉換為 `/#/` 結尾，這是正常現象，確保了在任何子路徑下都能正常運作。

### 3. 環境變數 (可選)
若需要設定環境變數，請至 **Settings** > **Secrets and variables** > **Actions** > **Variables** 新增：
-   `VITE_APP_TITLE`: 網站標題
-   `VITE_PORT`: 開發埠號 (部署時通常不影響)

## 📂 專案結構

```
ltgame/
├── src/
│   ├── components/      # 共用元件 (按鈕、輸入框、版面配置等)
│   ├── contexts/        # React Context (全域狀態管理)
│   ├── pages/           # 主要頁面 (Game.jsx, Admin.jsx, Home.jsx)
│   ├── services/        # 外部服務整合 (SheetService.js)
│   ├── utils/           # 工具函式 (ladderLogic.js 爬梯演算法)
│   ├── App.jsx          # 路由設定
│   └── main.jsx         # 進入點
├── public/              # 靜態資源
├── index.html           # HTML 進入點
├── package.json         # 專案設定與相依套件
└── vite.config.js       # Vite 設定檔
```

---
© 2026 毓秀堂貿易有限公司 All rights reserved.
