# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  # 全程照護互動手冊

  提供 30–60 歲、沒有醫療背景的照顧者快速查找照護資訊的互動式電子書。

  ## 內容原則

  本專案的醫療、照護與飲食內容嚴格限定整理自以下兩份使用者提供的文件：

  - `全程照護手冊.docx`
  - `飲食照護建議.docx`

  沒有加入其他資料來源。

  ## 功能

  - 全書關鍵字搜尋與結果標示
  - 八大主題與各章子目錄
  - 隨時回到首頁或完整目錄
  - 90%–130% 全站字體縮放，設定會保留在瀏覽器中
  - 手機、平板與桌面響應式版面
  - 所有內容隨專案打包，可離線閱讀

  ## 公開網站與 QR Code

  - 公開網站：`https://just123478.github.io/caregiver-interactive-ebook/`
  - 高解析度 QR Code：`public/caregiver-ebook-qr.png`

  ## 開發

  - `npm run dev`：啟動開發伺服器
  - `npm run lint`：執行 ESLint
  - `npm run build`：建立正式版本
  - `npm run preview`：預覽正式版本

  VS Code 已建立「啟動互動電子書」工作，可由「終端機 → 執行工作」啟動。

  ## 主要檔案

  - `src/content.ts`：兩份 Word 文件整理後的結構化內容
  - `src/App.tsx`：搜尋、導覽、目錄、閱讀與字體控制
  - `src/App.css`：互動電子書版面與響應式設計
  - `src/index.css`：全站色彩、字體與基礎樣式
    files: ['**/*.{ts,tsx}'],
