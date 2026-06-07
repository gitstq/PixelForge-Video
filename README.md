<p align="center">
  <h1 align="center">🎬 PixelForge Video</h1>
  <p align="center"><strong>Lightweight Browser-Based Video Editor</strong></p>
  <p align="center">
    <a href="#-简体中文">简体中文</a> •
    <a href="#-繁體中文">繁體中文</a> •
    <a href="#-english">English</a>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/Zero-Dependencies-brightgreen" alt="Zero Dependencies">
    <img src="https://img.shields.io/badge/Platform-Browser-blue" alt="Browser">
    <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License">
    <img src="https://img.shields.io/badge/Size-12%20Files-orange" alt="Lightweight">
  </p>
</p>

---

<a id="-简体中文"></a>

## 🎉 项目介绍

**PixelForge Video** 是一款完全在浏览器端运行的轻量级视频编辑器，**零外部依赖**，打开 HTML 文件即可使用。

🎯 **解决的核心痛点**：
- 现有开源视频编辑器（如 OpenCut）体积庞大，需要 Node.js 服务端支持
- 在线视频编辑平台需要上传视频到服务器，存在**隐私泄露风险**
- 简单的视频剪辑需求（裁剪、加滤镜、加文字）却要安装几百 MB 的软件

✨ **PixelForge Video 的差异化亮点**：
- **零依赖**：纯 HTML/CSS/JavaScript，无需安装任何东西
- **纯客户端**：视频永远不会离开你的设备，100% 隐私安全
- **内置 GIF 编码器**：基于 LZW 算法的纯 JS 实现，无需外部库
- **单文件启动**：直接用浏览器打开 `index.html` 即可开始编辑
- **灵感来源**：受 OpenCut、CapCut 等项目的启发，专注于轻量化和隐私保护

---

## ✨ 核心特性

| 特性 | 描述 |
|------|------|
| 📹 **视频导入** | 支持拖拽或点击导入，兼容 MP4/WebM/OGG 格式 |
| ▶️ **实时预览** | Canvas 渲染引擎，播放/暂停/停止/音量控制 |
| ✂️ **时间轴裁剪** | 可视化时间轴，拖拽手柄精确裁剪起止时间 |
| 🎨 **9 种滤镜** | 灰度、复古、模糊、亮度、对比度、饱和度、反色、色相旋转、透明度 |
| 🖼️ **8 个预设** | Original、Vintage、Film Noir、Warm、Cool、Dramatic、Faded、Vivid |
| ✏️ **文字叠加** | 自定义文字内容、字体大小、颜色、描边、位置、透明度，支持多个叠加层 |
| 🎵 **音频提取** | 基于 Web Audio API，从视频中提取音频并导出为 WAV |
| 🖼️ **GIF 导出** | 内置 LZW 编码器，可调 FPS/宽度/质量，导出 GIF 动图 |
| 📤 **视频导出** | 基于 MediaRecorder API，导出编辑后的 WebM 视频 |
| ⌨️ **快捷键** | `Space` 播放/暂停，`Esc` 停止 |
| 📱 **响应式设计** | 深色主题 UI，适配桌面端和移动端 |

---

## 🚀 快速开始

### 环境要求

- 现代浏览器（Chrome 80+、Firefox 78+、Edge 80+、Safari 14+）
- 无需安装任何依赖

### 安装与运行

**方式一：直接打开（最简单）**

```bash
# 克隆项目
git clone https://github.com/gitstq/PixelForge-Video.git
cd PixelForge-Video

# 直接用浏览器打开 index.html
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

**方式二：本地 HTTP 服务器（推荐，支持更多功能）**

```bash
# Python
cd PixelForge-Video
python3 -m http.server 8765

# Node.js
npx serve .

# 然后访问 http://localhost:8765
```

**方式三：在线体验**

直接访问 [GitHub Pages](https://gitstq.github.io/PixelForge-Video/) （如已部署）

---

## 📖 详细使用指南

### 1️⃣ 导入视频

拖拽视频文件到编辑区域，或点击「Drop video here」区域选择文件。支持 MP4、WebM、OGG 格式。

### 2️⃣ 播放与预览

- 点击播放按钮或按 `Space` 键播放/暂停
- 使用进度条拖拽跳转到指定位置
- 按 `Esc` 键停止播放并回到起始位置

### 3️⃣ 裁剪视频

在时间轴上拖拽左右手柄，设置裁剪的起止时间。只有高亮区域的内容会被导出。

### 4️⃣ 应用滤镜

在右侧面板中选择滤镜类型，或使用预设一键应用。所有滤镜参数均可通过滑块实时调整。

### 5️⃣ 添加文字

切换到「Text」面板，输入文字内容，调整字体大小、颜色、位置等参数，点击「Add Overlay」添加到视频上。

### 6️⃣ 导出

切换到「Export」面板，选择导出格式：
- **WebM 视频**：导出编辑后的完整视频
- **GIF 动图**：设置 FPS 和宽度，导出为 GIF
- **WAV 音频**：仅提取音频轨道

---

## 💡 设计思路与迭代规划

### 设计理念

- **隐私优先**：所有处理在浏览器端完成，视频数据不会上传到任何服务器
- **零门槛**：无需安装、无需注册、无需付费，打开即用
- **模块化**：每个功能模块独立，便于扩展和维护
- **事件驱动**：模块间通过事件发射器通信，低耦合高内聚

### 技术选型

| 技术 | 用途 | 原因 |
|------|------|------|
| Canvas API | 视频帧渲染与处理 | 浏览器原生支持，性能优秀 |
| MediaRecorder API | 视频录制导出 | 无需第三方库，原生支持 WebM |
| Web Audio API | 音频提取与处理 | 浏览器原生音频处理能力 |
| LZW 算法 | GIF 编码 | 经典高效的无损压缩算法 |

### 后续迭代计划

- [ ] 🎬 多轨道时间轴支持
- [ ] 🔄 视频格式转换（MP4 ↔ WebM）
- [ ] 📊 视频基本信息展示（分辨率、帧率、码率）
- [ ] 🎭 转场效果（淡入淡出、滑动等）
- [ ] 💾 项目保存/加载（JSON 格式）
- [ ] 🌐 多语言 UI 支持
- [ ] 📦 PWA 支持（离线使用）

---

## 📦 打包与部署

本项目为纯前端项目，无需打包构建。

### 部署到任意静态托管

```bash
# GitHub Pages
git push origin main
# 在仓库 Settings → Pages 中选择 main 分支

# Vercel
npx vercel

# Netlify
# 直接拖拽项目文件夹到 Netlify Drop
```

### 兼容环境

| 浏览器 | 最低版本 |
|--------|---------|
| Chrome | 80+ |
| Firefox | 78+ |
| Edge | 80+ |
| Safari | 14+ |

> ⚠️ Safari 对 MediaRecorder API 的支持有限，建议使用 Chrome 或 Firefox 以获得最佳体验。

---

## 🤝 贡献指南

欢迎任何形式的贡献！请遵循以下规范：

### 提交 PR

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feat/your-feature`
3. 提交更改：`git commit -m "feat: add your feature"`
4. 推送分支：`git push origin feat/your-feature`
5. 提交 Pull Request

### 提交规范

遵循 [Angular Commit Convention](https://www.conventionalcommits.org/)：

- `feat`: 新增功能
- `fix`: 修复问题
- `docs`: 文档更新
- `refactor`: 代码重构
- `style`: 样式调整
- `test`: 测试相关
- `chore`: 构建/工具链相关

### Issue 反馈

发现 Bug 或有功能建议？请提交 [Issue](https://github.com/gitstq/PixelForge-Video/issues)，我们会尽快回复。

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源，可自由用于个人和商业用途。

```
MIT License

Copyright (c) 2026 PixelForge Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/gitstq">gitstq</a>
</p>

---

<a id="-繁體中文"></a>

## 🎉 專案介紹

**PixelForge Video** 是一款完全在瀏覽器端運作的輕量級影片編輯器，**零外部依賴**，打開 HTML 檔案即可使用。

🎯 **解決的核心痛點**：
- 現有開源影片編輯器（如 OpenCut）體積龐大，需要 Node.js 伺服器端支援
- 線上影片編輯平台需要上傳影片到伺服器，存在**隱私洩露風險**
- 簡單的影片剪輯需求（裁剪、加濾鏡、加文字）卻要安裝幾百 MB 的軟體

✨ **PixelForge Video 的差異化亮點**：
- **零依賴**：純 HTML/CSS/JavaScript，無需安裝任何東西
- **純客戶端**：影片永遠不會離開你的裝置，100% 隱私安全
- **內建 GIF 編碼器**：基於 LZW 演算法的純 JS 實現，無需外部函式庫
- **單檔案啟動**：直接用瀏覽器打開 `index.html` 即可開始編輯
- **靈感來源**：受 OpenCut、CapCut 等專案的啟發，專注於輕量化和隱私保護

---

## ✨ 核心特性

| 特性 | 描述 |
|------|------|
| 📹 **影片匯入** | 支援拖曳或點擊匯入，相容 MP4/WebM/OGG 格式 |
| ▶️ **即時預覽** | Canvas 渲染引擎，播放/暫停/停止/音量控制 |
| ✂️ **時間軸裁剪** | 視覺化時間軸，拖曳把手精確裁剪起止時間 |
| 🎨 **9 種濾鏡** | 灰階、復古、模糊、亮度、對比度、飽和度、反色、色相旋轉、透明度 |
| 🖼️ **8 個預設** | Original、Vintage、Film Noir、Warm、Cool、Dramatic、Faded、Vivid |
| ✏️ **文字疊加** | 自訂文字內容、字體大小、顏色、描邊、位置、透明度，支援多個疊加層 |
| 🎵 **音訊提取** | 基於 Web Audio API，從影片中提取音訊並匯出為 WAV |
| 🖼️ **GIF 匯出** | 內建 LZW 編碼器，可調 FPS/寬度/品質，匯出 GIF 動圖 |
| 📤 **影片匯出** | 基於 MediaRecorder API，匯出編輯後的 WebM 影片 |
| ⌨️ **快捷鍵** | `Space` 播放/暫停，`Esc` 停止 |
| 📱 **響應式設計** | 深色主題 UI，適配桌面端和行動端 |

---

## 🚀 快速開始

### 環境要求

- 現代瀏覽器（Chrome 80+、Firefox 78+、Edge 80+、Safari 14+）
- 無需安裝任何依賴

### 安裝與運行

**方式一：直接打開（最簡單）**

```bash
# 克隆專案
git clone https://github.com/gitstq/PixelForge-Video.git
cd PixelForge-Video

# 直接用瀏覽器打開 index.html
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

**方式二：本地 HTTP 伺服器（推薦，支援更多功能）**

```bash
# Python
cd PixelForge-Video
python3 -m http.server 8765

# Node.js
npx serve .

# 然後訪問 http://localhost:8765
```

---

## 📖 詳細使用指南

### 1️⃣ 匯入影片

拖曳影片檔案到編輯區域，或點擊「Drop video here」區域選擇檔案。支援 MP4、WebM、OGG 格式。

### 2️⃣ 播放與預覽

- 點擊播放按鈕或按 `Space` 鍵播放/暫停
- 使用進度條拖曳跳轉到指定位置
- 按 `Esc` 鍵停止播放並回到起始位置

### 3️⃣ 裁剪影片

在時間軸上拖曳左右把手，設定裁剪的起止時間。只有高亮區域的內容會被匯出。

### 4️⃣ 套用濾鏡

在右側面板中選擇濾鏡類型，或使用預設一鍵套用。所有濾鏡參數均可透過滑桿即時調整。

### 5️⃣ 新增文字

切換到「Text」面板，輸入文字內容，調整字體大小、顏色、位置等參數，點擊「Add Overlay」新增到影片上。

### 6️⃣ 匯出

切換到「Export」面板，選擇匯出格式：
- **WebM 影片**：匯出編輯後的完整影片
- **GIF 動圖**：設定 FPS 和寬度，匯出為 GIF
- **WAV 音訊**：僅提取音訊軌道

---

## 💡 設計思路與迭代規劃

### 設計理念

- **隱私優先**：所有處理在瀏覽器端完成，影片資料不會上傳到任何伺服器
- **零門檻**：無需安裝、無需註冊、無需付費，打開即用
- **模組化**：每個功能模組獨立，便於擴展和維護
- **事件驅動**：模組間透過事件發射器通信，低耦合高內聚

### 後續迭代計畫

- [ ] 🎬 多軌道時間軸支援
- [ ] 🔄 影片格式轉換（MP4 ↔ WebM）
- [ ] 📊 影片基本資訊展示（解析度、幀率、位元率）
- [ ] 🎭 轉場效果（淡入淡出、滑動等）
- [ ] 💾 專案儲存/載入（JSON 格式）
- [ ] 🌐 多語言 UI 支援
- [ ] 📦 PWA 支援（離線使用）

---

## 📦 打包與部署

本專案為純前端專案，無需打包建置。部署到任意靜態託管即可。

### 相容環境

| 瀏覽器 | 最低版本 |
|--------|---------|
| Chrome | 80+ |
| Firefox | 78+ |
| Edge | 80+ |
| Safari | 14+ |

> ⚠️ Safari 對 MediaRecorder API 的支援有限，建議使用 Chrome 或 Firefox 以獲得最佳體驗。

---

## 🤝 貢獻指南

歡迎任何形式的貢獻！請遵循 [Angular Commit Convention](https://www.conventionalcommits.org/) 提交規範。

---

## 📄 開源協議

本專案基於 [MIT License](LICENSE) 開源，可自由用於個人和商業用途。

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/gitstq">gitstq</a>
</p>

---

<a id="-english"></a>

## 🎉 About

**PixelForge Video** is a lightweight video editor that runs entirely in your browser with **zero external dependencies**. Just open the HTML file and start editing.

🎯 **Problems it solves**:
- Existing open-source video editors (like OpenCut) are heavy and require Node.js server setup
- Online video editors upload your videos to their servers — **privacy risk**
- Simple editing tasks (trimming, filters, text overlay) shouldn't require installing hundreds of MBs of software

✨ **What makes PixelForge Video different**:
- **Zero dependencies** — Pure HTML/CSS/JavaScript, nothing to install
- **100% client-side** — Your videos never leave your device, complete privacy
- **Built-in GIF encoder** — Pure JS LZW-based implementation, no external libraries
- **Single-file launch** — Just open `index.html` in your browser
- **Inspired by** OpenCut, CapCut, and similar projects, with a focus on lightweight design and privacy

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📹 **Video Import** | Drag & drop or click to import, supports MP4/WebM/OGG |
| ▶️ **Live Preview** | Canvas rendering engine with play/pause/stop/volume controls |
| ✂️ **Timeline Trimming** | Visual timeline with draggable handles for precise cut points |
| 🎨 **9 Filters** | Grayscale, Sepia, Blur, Brightness, Contrast, Saturation, Invert, Hue Rotate, Opacity |
| 🖼️ **8 Presets** | Original, Vintage, Film Noir, Warm, Cool, Dramatic, Faded, Vivid |
| ✏️ **Text Overlay** | Custom text with font size, color, stroke, position, opacity — multiple layers supported |
| 🎵 **Audio Extract** | Extract audio from video using Web Audio API, export as WAV |
| 🖼️ **GIF Export** | Built-in LZW encoder with adjustable FPS/width/quality |
| 📤 **Video Export** | Export edited video as WebM via MediaRecorder API |
| ⌨️ **Keyboard Shortcuts** | `Space` to play/pause, `Esc` to stop |
| 📱 **Responsive Design** | Dark theme UI, works on desktop and mobile |

---

## 🚀 Quick Start

### Requirements

- A modern browser (Chrome 80+, Firefox 78+, Edge 80+, Safari 14+)
- No dependencies to install

### Installation & Running

**Option 1: Open directly (simplest)**

```bash
# Clone the project
git clone https://github.com/gitstq/PixelForge-Video.git
cd PixelForge-Video

# Open index.html in your browser
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

**Option 2: Local HTTP server (recommended)**

```bash
# Python
cd PixelForge-Video
python3 -m http.server 8765

# Node.js
npx serve .

# Then visit http://localhost:8765
```

---

## 📖 Usage Guide

### 1️⃣ Import Video

Drag and drop a video file onto the editor area, or click the "Drop video here" zone to browse. Supports MP4, WebM, OGG.

### 2️⃣ Playback & Preview

- Click the play button or press `Space` to play/pause
- Drag the progress bar to seek to a specific position
- Press `Esc` to stop and return to the beginning

### 3️⃣ Trim Video

Drag the left and right handles on the timeline to set the trim start and end points. Only the highlighted region will be exported.

### 4️⃣ Apply Filters

Select a filter type in the right panel, or use a preset for one-click application. All filter parameters can be adjusted in real-time via sliders.

### 5️⃣ Add Text Overlay

Switch to the "Text" panel, enter your text content, adjust font size, color, position, etc., and click "Add Overlay" to place it on the video.

### 6️⃣ Export

Switch to the "Export" panel and choose your format:
- **WebM Video** — Export the full edited video
- **GIF Animation** — Set FPS and width, export as GIF
- **WAV Audio** — Extract the audio track only

---

## 💡 Design Philosophy & Roadmap

### Design Principles

- **Privacy First** — All processing happens in the browser; no data is sent to any server
- **Zero Barrier** — No install, no sign-up, no payment — just open and edit
- **Modular** — Each feature module is independent, making it easy to extend and maintain
- **Event-Driven** — Modules communicate via a custom event emitter for loose coupling

### Tech Stack

| Technology | Purpose | Why |
|------------|---------|-----|
| Canvas API | Video frame rendering & processing | Native browser support, excellent performance |
| MediaRecorder API | Video recording & export | Native WebM support, no third-party libraries |
| Web Audio API | Audio extraction & processing | Native browser audio capabilities |
| LZW Algorithm | GIF encoding | Classic, efficient lossless compression |

### Roadmap

- [ ] 🎬 Multi-track timeline support
- [ ] 🔄 Video format conversion (MP4 ↔ WebM)
- [ ] 📊 Video metadata display (resolution, frame rate, bitrate)
- [ ] 🎭 Transition effects (fade, slide, etc.)
- [ ] 💾 Project save/load (JSON format)
- [ ] 🌐 Multi-language UI
- [ ] 📦 PWA support (offline usage)

---

## 📦 Deployment

This is a pure frontend project — no build step required. Deploy to any static hosting:

```bash
# GitHub Pages
git push origin main
# Go to Settings → Pages → Select main branch

# Vercel
npx vercel

# Netlify
# Drag and drop the project folder to Netlify Drop
```

### Browser Compatibility

| Browser | Minimum Version |
|---------|----------------|
| Chrome | 80+ |
| Firefox | 78+ |
| Edge | 80+ |
| Safari | 14+ |

> ⚠️ Safari has limited MediaRecorder API support. Chrome or Firefox is recommended for the best experience.

---

## 🤝 Contributing

Contributions of all kinds are welcome! Please follow these guidelines:

1. Fork this repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push the branch: `git push origin feat/your-feature`
5. Submit a Pull Request

### Commit Convention

Follow [Angular Commit Convention](https://www.conventionalcommits.org/):

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation update
- `refactor`: Code refactoring
- `style`: Style adjustments
- `test`: Test related
- `chore`: Build/tooling related

### Issue Reporting

Found a bug or have a feature request? Please submit an [Issue](https://github.com/gitstq/PixelForge-Video/issues).

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Free for personal and commercial use.

```
MIT License

Copyright (c) 2026 PixelForge Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/gitstq">gitstq</a>
</p>
