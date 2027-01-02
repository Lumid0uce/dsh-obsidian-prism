<div align="center">

<img src="./icon.svg" width="96" height="96" alt="Prism Optical for DSH Logo" />

# 黑曜棱镜 · Prism Optical for DSH

**更好看、更顺手的 DeepSeek Harness (`DSH`) 光学 UI 与工作流套件**

**简体中文（当前）** | [English](./README.en.md)

Classic 四色 × Borealis 4×2 素烧陶瓷画廊 · Antigravity 1:1 顶栏与概览卡 · WebGL2 物理上下文药水瓶 · 9 套品牌推理滑块 · 零依赖按需启停

[**路线图 (Roadmap)**](./docs/ROADMAP.md) · [**宿主兼容矩阵 (Host Matrix)**](./docs/host-compat/matrix.md) · [**更新日志 (CHANGELOG)**](./CHANGELOG.md) · [**下载发行版 (Releases)**](https://github.com/Lumid0uce/dsh-obsidian-prism/releases) · [**问题反馈 (Issues)**](https://github.com/Lumid0uce/dsh-obsidian-prism/issues)

<p>
  <a href="https://github.com/Lumid0uce/dsh-obsidian-prism/releases"><img src="https://img.shields.io/github/v/release/Lumid0uce/dsh-obsidian-prism?style=flat-square&color=3186ff&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Version-1.2.23-0f172a?style=flat-square" alt="Version 1.2.23" />
  <img src="https://img.shields.io/badge/DSH-0.2.3%2B%20%7C%200.3.x%20%7C%200.4.0--rc.2-1e293b?style=flat-square" alt="DSH Compatibility" />
  <img src="https://img.shields.io/badge/Dependencies-0%20Runtime-10b981?style=flat-square" alt="Zero Runtime Dependencies" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="./NOTICE"><img src="https://img.shields.io/badge/Attribution-Required%20(NOTICE)-8b5cf6?style=flat-square" alt="Attribution Required" /></a>
</p>

<br />

<picture>
  <source media="(prefers-color-scheme: light)" srcset="./assets/screenshots/hero-light.webp" />
  <source media="(prefers-color-scheme: dark)" srcset="./assets/screenshots/hero-dark.webp" />
  <img src="./assets/screenshots/hero-dark.webp" width="100%" alt="Prism Optical for DSH — Obsidian Dark 与 Daylight Crystal 效果展示" />
</picture>

<p><sub>上图根据 GitHub 深 / 浅色模式自动切换展示 Obsidian Dark 与 Daylight Crystal 效果（所有工作区与对话内容均为示意场景）。</sub></p>

</div>

> **非官方社区移植项目与商标免责声明 (Non-Affiliation Disclaimer)**
>
> **Prism Optical for DSH (`dsh-obsidian-prism`) is an independent community port inspired by [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism), and is not affiliated with or endorsed by RMvdesi, DeepSeek, or Google LLC.**
> 本项目是基于 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 视觉语言与设计体系打造的 **DeepSeek Harness (DSH) 社区独立移植版**，整体采用 **`GPL-3.0-only`** 开源协议并完整保留上游署名与声明（[`NOTICE`](./NOTICE)、[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)）。安装前请先阅读文末完整 [**五维免责声明与安全边界说明**](#免责声明与安全边界说明)。

---

## 01 · 多主题产品画廊：Classic 黑曜棱镜 × Borealis 素烧极光双旗舰

<p align="center">
  <img src="./assets/screenshots/prism-dock-gallery.webp" width="100%" alt="Prism Studio 控制中心（深空黑曜中文 / 暖白画册英文双态与多主题画廊）" />
</p>

- **右侧 Shadow-DOM 隔离 Prism Dock v3 控制中心**：按 `Ctrl+Alt+O` 或点右上角 **`△`** 呼出，支持靠右拖宽、`/` 搜索、`1–6` 切页、改键撤销、实时光学标本预览、自定义 CSS 热编辑与配置 JSON 导出/导入。
- **100% 本地零网络画廊**：开箱内置 **Classic 经典四色**、**Borealis 4×2 素烧陶瓷画室** 与 **跟随宿主（`host`）** 模式，一键切换、自动跟随 DSH 深浅色，不下载远程脚本、不用即零开销。
- **任意色板深度协调第三方主题**：自动识别并礼貌共存 `dsh-theme-cyrene`（昔涟印象）、`@michengai/dsh-codex-ui`、`dsh-plugin-wallpaper-engine` 等主题/壁纸插件，支持 `智能共存` / `宿主优先` / `棱镜优先` 三档策略。

### Classic 经典四色（内置即用）

<p align="center">
  <img src="./assets/screenshots/palettes.webp" width="100%" alt="Classic 四套内置深浅光学主题（Obsidian Dark / Warm Charcoal / Daylight Crystal / Warm Alabaster）" />
</p>

| 主题预设 | 配置键值 | 侧栏底色 | 主画布 | 适合场景 |
| :--- | :--- | :--- | :--- | :--- |
| **深空黑曜 (Obsidian Dark)** | `palette: "obsidian"` | `#141418` | `#0B0B0E` | 冷调深灰高对比，长时间写代码更锐利 |
| **暖炭玄岩 (Warm Charcoal)** | `palette: "warm"` | `#10100F` | `#141413` | 低蓝光暖炭底色，夜间阅读更护眼 |
| **白昼冷晶 (Daylight Crystal)** | `lightPreset: "crystal"` | `#E8EEF6` | `#F4F7FB` | 清冷浅灰蓝侧栏，白天办公通透清爽 |
| **暖白画册 (Warm Alabaster)** | `lightPreset: "alabaster"` | `#EBE6DC` | `#F6F4EE` | 柔和暖白纸感，久看也不刺眼 |

### Borealis 素烧极光（4×2 本地陶瓷画室）

<p align="center">
  <img src="./assets/screenshots/borealis-showcase.webp" width="100%" alt="Borealis 素烧极光 4×2 本地陶瓷画室（深色 + 浅色全览）" />
</p>

| 陶瓷画室 | 配置键值 | 强调釉色 | 极性支持 | 视觉气质 |
| :--- | :--- | :--- | :--- | :--- |
| **陶土暖红 (Terracotta)** | `borealisStudio: "terracotta"` | `#D97B5C` / `#C05A3A` | 深色 + 浅色 | 窑烧陶土暖调哑光瓷面，温润低蓝光 |
| **素白青瓷 (Porcelain)** | `borealisStudio: "porcelain"` | `#5DA9B4` / `#2D7D88` | 深色 + 浅色 | 青瓷釉面灰青质感，清透沉静 |
| **丁香薄荷 (Lilac Mint)** | `borealisStudio: "lilac_mint"` | `#A894D6` / `#7357B8` | 深色 + 浅色 | 低饱和紫雾与薄荷釉色，柔和护眼 |
| **深海静夜 (Deep Night)** | `borealisStudio: "deep_night"` | `#7CA4E8` / `#3B63B8` | 深色 + 浅色 | 深靛蓝夜色哑光瓷面，专注沉浸 |

---

## 02 · Antigravity 1:1 首页用量仪表板、顶栏、概览浮卡与清爽工作流

<p align="center">
  <img src="./assets/screenshots/codex-flow-diff.webp" width="100%" alt="Antigravity 1:1 概览浮卡、文件徽章芯片、行内 Diff 与右键菜单实机界面" />
</p>

- **Antigravity 1:1 首页本地用量仪表板**：在新会话空白 Hero 屏通过纯 CSS 复刻 Antigravity 布局（顶部标题 + 居中烟熏玻璃用量卡 + 底部置底输入框，零修改 React DOM），基于本机 DSH 会话与工作区快照实时汇总 **概览（3×2 KPI、主会话/子代理占比、24 周热力图与名著字数换算）/ 模型排行 / 项目排行**，支持单行摘要胶囊折叠、`总计 | 计费` 与 `全部 | 30 天 | 7 天` 筛选，以及 **`⤢` 36 周大图弹窗 + JSON/CSV 导出**（Prism Dock → 工作台支持 `Antigravity 底置 / 居中上方 / 关闭`）。
- **统一风格右上角顶栏**：完整直接显示全部 DSH 原生与第三方插件按钮（无折叠隐藏），统一 `28×28` / `7px` 圆角与 `14px` 细线图标风格，右侧顺排 **`[≡]` 概览开关 · `☾/☀` 原生明暗切换（直连 DSH `theme.setTheme`）· `△` Prism 控制中心 · `[◨]` 原生右侧栏**。
- **Antigravity 1:1「概览」浮卡、自动让路居中 & 右侧悬浮滚动条**：`260px` 克制毛玻璃 Layer-1 概览卡（外部玻璃引擎自动去重，任意色板下自动协调昔涟主题），展开时主对话区自动左移居中让路并无损隐藏 DSH 原生列宽拖拽条（Prism Dock → 工作台可一键开关），搭配 Antigravity 同款最右侧悬浮滚动条（静置 `3.5px` 轻隐、悬停/拖拽平滑加粗显轨）；顶部提供 **审查 / 文件 / 终端 / 浏览器（直连 DSH `0.4.0` 原生 `browser` 侧栏标签）/ 插件 `>`**；**子智能体 / 后台任务 / 产物** 在数量为 `0` 时自动隐藏、有条目时自动展开；与 DSH 原生会话面板（`[data-session-panel]`）防重叠共处。
- **清爽代码审阅与防打断体验**：
  - **CodexFlow & 行内 Diff**：将零碎步骤收纳为克制时间线；支持非 Git 只读行内 Diff、Better Sidebar 原生预览与按需 Git Diff。
  - **长代码块折叠与平滑光标**：已完成且 `>= 48` 行的代码块支持横幅内稳态折叠；光学平滑光标自动按滚动容器裁剪不越界。
  - **丝绒流式与防丢守卫**：`CSS.highlights` 五级水墨渐显（严格限定活跃流式区）、跨重启草稿自动留存、上下文阈值提醒胶囊动态锚定多行输入框上方不遮挡、中键丝滑滚屏。

---

## 03 · 1:1 WebGL2 物理上下文药水瓶 & 9 套品牌 120fps 推理滑块

<p align="center">
  <img src="./assets/screenshots/optics.webp" width="100%" alt="WebGL2 物理上下文药水瓶遥测浮卡与统一模型选择器（DeepSeek-V4.1-Flash Max / Gemini 3 Pro Max 推理滑块）" />
</p>

- **绑定 DSH 底部统计栏（`[data-composer-dock]`）**：外覆烟熏玻璃胶囊，左键点击任意统计项弹出与全局壁纸 / 主题色实时联动的磨砂玻璃双栏 HUD（按住 **`Shift + 左键`** 随时直通 DSH 原生弹窗）。
  - **左侧 WebGL2 `#version 300 es` 物理水瓶**：`94×204` 硼硅玻璃管、3D 椭圆液面、3 倍频 FBM 电离等离子体、24 节点浅水波 + 重力摆、上升气泡与水珠、激光刻度尺；支持戳瓶/拖拽晃动，静止自动 `0fps` 休眠，无 WebGL2 自动 2D 降级。
  - **右侧瑞士仪表盘**：一键 **`✦ 压缩`（`/compact`）**、3 段上下文构成条（`系统 / 消息 / 工具` + 85% 容量线与个人提醒线）、**速度 / 真实 TTFT 延迟 / 可切换单次·平均缓存命中率** 三列卡片，底部支持 **`[ 本会话 | 全部 ]`** 跨会话聚合与 JSON / CSV 导出。
- **统一烟熏玻璃模型选择器 & 9 套品牌推理滑块**：
  - 原生适配 DSH `0.3.x / 0.4.0` `[data-model-menu]`，未选模型或模型缺失时自动退回原生选择器；支持多词模糊搜索、供应商胶囊滚轮横滑、品牌 SVG 图标与 **`effortMemoryMap` 跨重启按模型记忆推理档位**。
  - 可在列表与**周期模型网格**之间切换，选择器会记住上次使用的布局。
  - 9 套纯 GPU 120fps 品牌滑块：**Gemini**、**Claude**、**DeepSeek**、**Xiaomi / MiMo**、**Qwen**、**OpenAI / GPT**、**Kimi**、**GLM 智谱**、**其他模型**；自动识别并礼貌退让 `dsh-codex-effort-slider`。

---

## 04 · 壁纸工坊 v2、像素桌宠、划词批注分享与零泄漏多插件底座

<p align="center">
  <img src="./assets/screenshots/companions.webp" width="100%" alt="壁纸工坊 v2（黑曜焦散与 Visual DNA 铭牌）及像素桌宠小队实机特写" />
</p>

- **壁纸工坊 v2（5 区 Mica 取色 & `Alt+Shift+W` 鉴赏）**：支持静态图（`JPG / PNG / WebP / GIF / AVIF`）与视频（`MP4 / WebM`），内置 12 项 IndexedDB 本地缩略图库（大小写不敏感去重）及复用宿主鉴权的 HTTP `Range` 宿主路由；`30×17` 离屏 5 区 Mica 自动取色并随 DSH 明暗模式实时重采样，失焦自动 `0fps` 暂停，检测到 `dsh-plugin-wallpaper-engine` 自动退让。
- **壁纸自适应配色**：在 Prism Dock → **壁纸工坊** 预览从壁纸提取的四种颜色。点击首页铭牌上的色点，即可让侧栏、输入框和概览卡共用所选强调色。可在自动匹配、画册编辑、专注护字和沉浸展示四种模式间切换。
- **会话底部流光**：随发送、生成和等待审批等状态变化。`v1.2.10` 修复了新建或切换会话后流光消失、启用桌宠后工作区按钮与输入框间距过大的问题。
- **划词批注篮、右键菜单与 2× HiDPI 分享卡片**：对话正文划词收集带编号（`①②③…`）修订批注一键填入输入框（自动避让右侧栏与桌宠）；右键菜单支持复制选区/代码块/全文、快速引用与纯 Canvas 2D **2× HiDPI PNG 分享卡片**（黑曜石 / 暖岩 / 瓷白三套主题；`Shift + 右键` 保留系统原版菜单）。
- **Omni 原生预览 & 零泄漏运行底座**：本地文本/图片/音视频/PDF 原生预览（超 200 MiB 自动交回宿主，严格拦截敏感路径/URL/目录穿越）；全站观察器与定时器按需启停、低电量自动省电，通过独立 VM **重复挂载 → 热切换 → 卸载零泄漏压测门禁**。

---

<details>
<summary><strong>技术细节：Cordis Web Bundle 架构、DSH 0.4.0 契约、安全与测试门禁（点击展开）</strong></summary>

- **标准 DSH Cordis Web Bundle 架构**：通过零依赖确定性构建脚本 `scripts/build.mjs` 将 `src/` 模块与样式表编译为 `index.js`（宿主端）与 `client.js`（浏览器端 `window.__ModuleLoader__.load(...)`），零顶层全局词法声明，原生兼容 DSH `0.3.x / 0.4.0` `MainScriptRealm` 经典脚本域与 `dsh-unlag` 热重载。
- **DSH `0.4.0-rc.2` 逐项契约验证**：详见 [**宿主兼容矩阵 (`docs/host-compat/matrix.md`)**](./docs/host-compat/matrix.md)——覆盖 `engines.dsh`（`>=0.2.3`）prerelease semver 门禁、`webServer.register({ kind: 'prefix', auth: 'required' })`、`webserver/index-inject` 防首屏暗闪、`[data-model-menu]`、`[data-selection-action-bar]`、`[data-global-panel]`、`[data-queue-dock]`、`[data-session-panel]` 2px 滚动条槽与底部流光补偿、`[data-chat-flow-kind="user"]`、`--dsw-font-family` / `--ds-font-family-code` 字体同步、`sidebarRight.openTab('browser')` 与 `theme.setTheme('light'|'dark')`。
- **防泄漏与纵深安全**：宿主壁纸媒体路由采用严格白名单扩展名 + `lstatSync` 拒软链 + 目录前缀越界拦截 + 流关闭自动回收；全站 0 处 `innerHTML` 赋值、0 处未定义 `--op-*` CSS 变量、0 处 `:has()` 选择器、圆角显式声明 `corner-shape: round !important;` 防超椭圆变形；零依赖回归测试覆盖 VM 重复挂载与卸载。

</details>

---

## 快速安装指南 (Quick Start)

### 方式一：从 GitHub 发行版直接安装（推荐）

以下命令固定安装 [v1.2.23](https://github.com/Lumid0uce/dsh-obsidian-prism/releases/tag/v1.2.23)。也可以将命令中的 `.tgz` 地址粘贴到 DSH Desktop 插件管理中。方式二跟随 `main` 开发分支，可能与发行版不同。

```bash
dsh plugin --profile desktop add https://github.com/Lumid0uce/dsh-obsidian-prism/releases/download/v1.2.23/dsh-obsidian-prism-1.2.23.tgz
```

### 方式二：从 GitHub 仓库或本地源码安装（适合开发调试）

需 **Node.js >= 20**（零外部 `npm install` 运行时依赖）：

```bash
# 直接从 GitHub 安装最新 main
dsh plugin --profile desktop add github:Lumid0uce/dsh-obsidian-prism

# 或本地克隆、构建验收并软链安装
git clone https://github.com/Lumid0uce/dsh-obsidian-prism.git
cd dsh-obsidian-prism
npm run verify
dsh plugin --profile desktop add "$(pwd)"
```

本地修改并构建后，在 DSH 内按 `Ctrl+R` 即可热重载客户端；需要替换宿主端 Cordis 路由时，打开 Prism Dock → **系统** → **热重载 DSH 插件**（或点 `dsh-unlag` 刷新按钮）。

---

## 常用快捷键

- **`Ctrl + Alt + O`**：打开 / 收起 **Prism Dock v3 控制中心**（也可直接点右上角 **`△`** 图标）
- **`Ctrl + Alt + Shift + X`**：一键无损开关黑曜棱镜（与昔涟 `Ctrl + Alt + X` 错开；支持 URL 参数 `?prism=off` 应急关闭）
- **`Alt + Shift + L`**：在编辑器外打开会话大纲，用 `Alt + ↑ / ↓` 在已加载的轮次间跳转
- **`Alt + Shift + E`**：默认用 AI 在输入框中实时改写草稿，按 Esc 可取消，完成后可撤回。不会自动发送聊天消息
- **`Alt + Shift + W`**：进入 / 退出 **壁纸纯净鉴赏模式**（`Esc` 或点击任意处退出）
- **`Shift + 左键点击底部统计栏`**：直通 DSH 原生会话统计/上下文弹窗
- **`Shift + 右键点击对话区`**：打开系统原版右键菜单
- 也可在 DSH **设置 → 通用 → 显示** 中直接开关主题、切换色板或打开控制中心。

---

## 常见问题与 DSH 兼容说明 (FAQ)

- **提示词优化会把哪些内容发给模型？**
  提示词优化默认使用 AI，已保存的本地模板选择会保留。点击 ✦ 或按快捷键才会把草稿交给所选模型，可能产生费用。启用上下文时还会附上近期对话、工作区名称和最近改动文件的相对路径。将上下文轮数设为「关闭」即可只发送草稿。
  右键点击 ✦ 可切换风格、关闭 AI 或直接打开模型设置。改写时在输入框内实时显示全文，完成后才写入草稿。按 Esc、继续编辑或遇到断流时会保留当前输入。连接失败时默认使用本地模板，可以关闭自动回退。切换自定义 API 地址或协议后，请按需重新填写密钥，留空保存会清除旧密钥。

- **当前验证兼容哪些 DSH 版本？**
  已实测验证 **`DSH 0.4.0-rc.2`**、**`0.4.0-rc.1`**、**`0.3.x`** 与 **`0.2.3+`**，详见 [**宿主兼容矩阵 (`docs/host-compat/matrix.md`)**](./docs/host-compat/matrix.md)。
- **和昔涟主题（`dsh-theme-cyrene`）或 Wallpaper Engine 一起装会冲突吗？**
  不会。内置多插件冲突守卫默认启用「智能共存」：保留昔涟开屏/花标/水印/`♪` 思考流光并自动将概览卡、原生会话面板和模型菜单协调至昔涟色系；检测到 `dsh-plugin-wallpaper-engine` 时自动退让壁纸与 Mica；检测到 `@michengai/dsh-codex-ui` 时自动去重毛玻璃；检测到 `dsh-codex-effort-slider` 时自动让出推理滑块；检测到 `dsh-pet` 时自动让出桌宠并避让右下角浮层。
- **如何彻底关闭或还原 DSH 原生界面？**
  按 **`Ctrl + Alt + Shift + X`** 或在 URL 加上 `?prism=off`，所有注入样式、浮层与观察器会瞬间无损剥离；卸载插件后不留任何宿主文件改动。

<details>
<summary><strong>开发命令与仓库目录结构（点击展开）</strong></summary>

#### 常用命令
```bash
npm run build      # 编译 src/ 与 CSS 生成零依赖 index.js 与 client.js
npm test           # 运行测试，安装开发依赖后同时运行 DOM 用例
npm run verify     # 依次运行 npm run build 和 npm test
npm run test:dom   # 可选的 DOM 回归；先用 npm install 安装开发依赖（含 jsdom）
npm pack           # 打包可分发的 .tgz 插件安装包
```

#### 核心目录结构
```text
dsh-obsidian-prism/
├── package.json / cordis.patch.yml / skin.json  # DSH Cordis Web Bundle 清单与外观配置
├── index.js / client.js                         # 零依赖构建产物（宿主端 / 浏览器端）
├── icon.svg / locale/*.json                     # 矢量图标与宿主多语言词条
├── LICENSE / NOTICE / THIRD_PARTY_NOTICES.md    # GPL-3.0 协议与上游署名/许可声明
├── README.md / README.en.md / CHANGELOG.md      # 中英文文档与版本更新日志
├── docs/                                        # ROADMAP.md、host-compat/matrix.md
├── scripts/build.mjs                            # 零依赖确定性打包脚本
├── src/
│   ├── host/index.js                            # 宿主端：webserver/index-inject 防暗闪 + 壁纸 Range 路由
│   ├── shared/                                  # config-schema.js、i18n.js
│   └── client/
│       ├── main.js / state.js / studio-panel.js # 客户端微内核、状态同步、Prism Dock v3 控制中心
│       ├── settings-rows.js / hot-reload.js     # DSH 原生设置项与热重载桥
│       ├── styles/                              # tokens(Classic+Borealis) / surfaces / motion / workbench / model-picker / overview-card / telemetry / context-annotations / settings-ui
│       └── features/                            # header-bar / overview-card / model-picker(+effortMemoryMap) / slider-themes / vial-core / session-telemetry / theme-gallery(Classic+Borealis) / wallpaper / prism-rim / smooth-caret / matrix-ripple / motion-engine / workbench-enhancer / context-annotations / omni-preview / non-git-diff / side-stage / codex-flow / conflict-guard / session-guards / ux-enhancements
└── test/                                        # 契约、安全、兼容性、资源清理与 DOM 回归测试
```

</details>

---

## 开源协议、二次开发规范与致谢

### 1. 开源协议与署名义务 (`GPL-3.0-only` + `NOTICE`)
本项目采用 **[GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)** 开源发布，并完整继承上游基于 GPL-3.0 第 7 条的法定附加归属声明 **[`NOTICE`](./NOTICE)**。

任何衍生修改、移植或再分发均须遵守：
1. **同源开源义务（Copyleft）**：衍生插件、主题包或安装包须以 **`GPL-3.0`** 公开完整对应源码，禁止闭源打包或闭源商业售卖。
2. **保留完整署名链**：保留 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)，并在 README 与设置界面保留对上游 [`RMvdesi/obsidian-prism`](https://github.com/RMvdesi/obsidian-prism) 的来源链接。
3. **标明修改与非官方界限**：清晰标明改动记录，不得将修改版冒充上游官方版本发布。

#### 下游引用模板
```markdown
> Built upon [Prism Optical for DSH](https://github.com/Lumid0uce/dsh-obsidian-prism) and upstream [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) by [@RMvdesi](https://github.com/RMvdesi), licensed under [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html). Upstream notices are preserved in `NOTICE` and `THIRD_PARTY_NOTICES.md`.
```

#### Citation (`BibTeX`)

机器可读的引用信息见 [`CITATION.cff`](./CITATION.cff)。

```bibtex
@software{dsh_obsidian_prism_2026,
  author       = {Lumid0uce and RMvdesi (Upstream)},
  title        = {{Prism Optical for DSH: Community GPL-3.0 Port of Obsidian Prism for DeepSeek Harness}},
  year         = {2026},
  version      = {1.2.23},
  license      = {GPL-3.0-only},
  url          = {https://github.com/Lumid0uce/dsh-obsidian-prism/releases/tag/v1.2.23}
}
```

### 2. 上游致谢（Upstream Credits）
- **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)** (`GPL-3.0-only`) — 本项目核心视觉体系、Classic & Borealis 配色语言、WebGL2 上下文药水瓶、Prism Dock 控制中心与工作流设计上游。
- **[0DNANCY/agy-claude-style](https://github.com/0DNANCY/agy-claude-style)** (`MIT`) — 基础配色 Token、弹簧物理与像素桌宠灵感来源。
- **[ATtacK030130/antigrative-dashboard](https://github.com/ATtacK030130/antigrative-dashboard)** (`MIT`) — 会话吞吐与缓存统计视图参考。
- **[LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider)** (`MIT`) & **[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)** — 推理档位滑块交互与共存礼让参考。
- **[wp3171216237/dsh-TUI](https://github.com/wp3171216237/dsh-TUI)** (`MIT`) — Deepy 像素蓝鲸视觉灵感参考。
- 完整版权与许可原文见 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

---

## 免责声明与安全边界说明

1. **非官方社区项目与商标边界**：本项目为独立的开源社区移植工程（`GPL-3.0-only`），与 **RMvdesi、DeepSeek、Google LLC** 无任何隶属、赞助或官方背书关系。
2. **GPL-3.0 `"AS IS"` 无担保与宿主升级兼容**：依据 [`GPL-3.0-only`](./LICENSE) 第 15–16 条，本软件按「现状」提供，不附带任何明示或默示担保；DSH 宿主更新 DOM/CSS/插槽契约时可能暂时影响局部外观，直至完成适配。
3. **纯 UI 与工作台边界**：本插件严格限定于前端 UI、视觉与只读工作台增强——**不修改宿主 `app.asar` 二进制、不窃取任何账号凭据或 API Key、不代理转发模型请求、不干涉账号风控逻辑**。
4. **数据备份与官方发布校验**：升级前建议先在 Prism Dock 中导出配置 JSON 备份，并仅从本仓库官方 [**Releases**](https://github.com/Lumid0uce/dsh-obsidian-prism/releases) 或源码构建安装。
5. **自定义资源版权责任**：用户自行导入的自定义 CSS（`custom.css`）、字体、图片或视频壁纸之版权与合规责任由用户自行承担。
