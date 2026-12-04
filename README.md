# 黑曜棱镜 · Prism Optical for DSH (`dsh-obsidian-prism`)

**为 DeepSeek Harness (DSH) 打造的光学 UI 与动效主题套件（Obsidian Prism 社区开源移植版）**

简体中文（当前） | [English](./README.en.md) | [分阶段移植路线图](./docs/ROADMAP.md) | [更新日志](./CHANGELOG.md)

> **开源声明与非官方提示**
> 本项目是基于 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 视觉语言与设计体系打造的 **DeepSeek Harness (DSH) 社区独立移植版**，整体采用 **GNU GPL-3.0-only** 开源协议，保留全部上游署名与声明（详见 [`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)）。本项目与 RMvdesi、DeepSeek 或 Google LLC 无隶属或背书关系。

---

## 完整功能一览（`v1.0.0-preview.7` · 预览调试版）

- **四套深浅光学主题（自动跟随 DSH 明暗模式）**：
  - **Obsidian 深空**、**Alabaster 暖岩**、**白昼冷晶**、**暖白画册**
  - 5 档工业强调色、3 档圆角、烟熏毛玻璃浮层、底部零模糊极光氛围层（`极夜琉纱` / `幽邃光晕`）、正文与代码字体/连字、中文阅读韵律优化
- **统一模型选择器与 9 套品牌专属推理滑块**：
  - 将 DSH 两级模型菜单收拢为单层黑曜石毛玻璃面板，内置多词模糊搜索、多供应商横排筛选胶囊、品牌 SVG 图标与自动避让输入框的向上视口对齐
  - **9 套模型家族专属推理滑块**（自动按模型名称优先识别，兼容中转站/聚合协议分组，120fps 锁步物理跟手与松手丝滑归位）：
    - **Gemini**（Google 四色彩虹棱镜光谱 + 四角星芒）、**Claude**（Ultracode 6 行像素矩阵抖动 + 竖槽握柄滑块）、**DeepSeek**（深海焦散水波 + 荧光微气泡）、**Xiaomi / MiMo**（澎湃橙光速流线 + 橙点胶囊滑块）、**Qwen**（紫青双螺旋星轨）、**OpenAI / GPT**（翡翠声波律动柱 + 双刻痕游标）、**Kimi**（冷月潮汐 + 月晕微尘）、**GLM 智谱**（皇家蓝晶体切面 + 菱形棱镜滑块）、**其他模型**（经典蓝紫星云 + 22 颗流动星尘）
  - 智能检测并兼容 `dsh-codex-effort-slider`
- **WebGL2 物理药水瓶与统一会话总览**：
  - 直接绑定 DSH 底部 3 项状态条（无多余工具栏胶囊），点击任意一项即弹出统一黑曜石浮层
  - 左侧 1:1 移植 WebGL2 `#version 300 es` 硼硅玻璃物理药水瓶（3D 椭圆液面、3 倍频 FBM 电离等离子体、24 节点浅水波 + 重力摆、上升气泡/滴落水珠、动态激光 Token 刻度尺、可戳/可晃动，支持 2D 降级）
  - 右侧集成 `会话总览`（上下文占用构成条、一键插入/复制 `/compact`、4 张 KPI 卡片、文学名著字数折算）与 `全部会话`（跨会话聚合统计与点击跳转）
- **氛围动效、自定义动静态壁纸与工作台增强**：
  - **字符波纹矩阵**（默认关闭，开启壁纸自动避让）、**近场指针边框流光**、**平滑输入光标**、**四级阻尼弹簧引擎**
  - **自定义静态 / 动态视频壁纸**（IndexedDB 本地持久化 + 可选宿主 HTTP Range 媒体路由，失焦 `0fps` 暂停）
  - **桌面宠物协同**（自动检测并无边框退让 [`PC2005-cloud/dsh-pet`](https://github.com/PC2005-cloud/dsh-pet)，内置像素宠物默认关闭）
  - **五级水墨流式淡入**（`CSS.highlights`）与 **长代码块一键折叠**（`>= 48` 行）
- **原生 DSH 集成与安全退场**：
  - 标准 DSH Cordis Web Bundle 插件，零外部运行时依赖、零 `:has(`、零原始 HTML 注入
  - 原生接入 DSH **通用设置**（`settings.general.item`），并提供 Shadow-DOM 实时控制面板（`Ctrl+Alt+O` / `Ctrl+Alt+X` / `?prism=off`）

> **明确裁剪项**：元素周期表模型选择器（Periodic Model Picker）按设计要求未纳入移植，保持 DSH 原生模型切换简洁轻量。

---

## 本地开发与安装到 DSH

### 1. 构建与测试（需要 Node.js >= 20）

```bash
npm run verify
```

### 2. 安装到 DSH Desktop Profile

```bash
# 直接从 GitHub 安装
dsh plugin --profile desktop add github:Lumid0uce/dsh-obsidian-prism

# 或本地克隆后软链调试
dsh plugin --profile desktop add <你的本地路径>/dsh-obsidian-prism
```

重启或刷新 DSH 窗口即可生效。

---

## 快捷键与使用

- **`Ctrl + Alt + O`**：打开 / 收起 **Prism Optical 控制面板**（实时调节四套主题、强调色、极光、圆角、字体与导入/导出配置 JSON）
- **`Ctrl + Alt + X`**：一键无损开关黑曜棱镜主题
- 也可在 DSH 的 **设置 → 通用** 中直接切换主题开关、配色方案、浅色质感或点击 **打开视觉面板**

---

## 开源协议

本项目遵循 **GNU General Public License v3.0 (`GPL-3.0-only`)**。任何二次修改或再分发须保持 GPL-3.0 开源并完整保留 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。
