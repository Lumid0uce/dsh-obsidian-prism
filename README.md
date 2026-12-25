# 黑曜棱镜 · Prism Optical for DSH (`dsh-obsidian-prism`)

**为 DeepSeek Harness (DSH `0.2.x` / `0.3.0+`) 打造的光学 UI、WebGL2 物理药水瓶与动效主题套件（Obsidian Prism 社区开源移植版）**

简体中文（当前） | [English](./README.en.md) | [分阶段移植路线图](./docs/ROADMAP.md) | [更新日志](./CHANGELOG.md)

> **开源声明与非官方提示**
> 本项目是基于 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 视觉语言与设计体系打造的 **DeepSeek Harness (DSH) 社区独立移植版**，整体采用 **GNU GPL-3.0-only** 开源协议，完整保留全部上游署名与声明（详见 [`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)）。本项目与 RMvdesi、DeepSeek 或 Google LLC 无隶属或背书关系。

---

**.32 控制中心**：在面板内按 `/` 搜索、`1–6` 切页；系统与兼容页支持改键撤销和靠右拖宽。输入区不截获数字和斜杠。如默认面板键与 DSH 冲突，从「设置 → 通用设置 → 打开视觉面板」改绑；系统拦截的组合键无法自动检测。

**.33 概览**：从「会话大纲」定位已加载提问，用「查看全部」筛选会话文档和已打开的右栏标签。「返回原位」只记本会话最近一次跳转。复制路径和纯文本插入取决于宿主提供的路径、编辑器和权限。

**.36 原生预览与行内 Diff**：在「总览 → 产物文档 → 查看全部」里，有明确路径的文件可交给 Better Sidebar 预览。点击「打开原生 Diff」时才查询当前会话的 Git 状态，核对仓库和文件后打开右栏 Diff 标签。优先显示未暂存变更，也支持仅暂存和未跟踪文件。缺少接口或路径时保留原有跳转；未找到对应变更时留在列表并提示。

**.37 模型菜单**：显示「请选择模型」或当前模型已不在列表时，使用 DSH 原生选择器。选好后下次打开可继续用 Prism。面板挂载失败或列表完全不可见时，自动退回原生菜单，不修改开关。

**.69 会话统计筛选**：当会话统计筛选值已被 DSH 移除或重命名时，按当前 facet 自动归一，避免列表空白和筛选状态卡死。

**.70 壁纸重复名**：壁纸库重复检测与替换按去空格、大小写不敏感名称比较，避免同一文件以不同大小写重复出现。

**.71 模型快照兼容**：模型选择器兼容 DSH 的 `providers` / `selection` 快照及 `provider`/`model` ID、名称字段别名，减少原生快照格式变化导致的空选择。

**.110 Omni 文件预览 v2**：对明确的本地文本、图片、音频/视频和 PDF/文档链接提供 DSH 原生预览按钮；携带宿主已有的大小/MIME 元数据但不读取文件，超过 200 MiB 自动让位给宿主，继续阻止敏感路径、网络 URL 和目录穿越。

**.111 主题画廊**：为四套本地主题提供描述、深浅模式标签、无障碍标题和双行预览卡；不下载远程主题、不启用 DLC。

**`v1.0.0` – `v1.0.8` 正式版收口与稳定性加固**：补齐上下文药水瓶可选配额窗口、持久化模型供应商筛选与双列网格偏好、流式渐显降级模式、页面刷新与 `dsh-unlag` 热重载安全（`hot-reload.js`）、会话大纲烟熏玻璃重塑与嵌入式 Chromium 回退、流畅光标（`#dsh-prism-caret`）祖先滚动容器裁剪防漂移、12+ 款外观插件及 `dsh-plugin-wallpaper-engine` 共存、以及零依赖构建与自动化回归验收。

## 核心特性一览（`v1.0.8`）

### 1. 四套光学主题、全站克制换肤与 Prism Dock v3 控制中心
- **四套深浅光学主题（自动跟随 DSH 明暗模式）**：**Obsidian 深空**、**Alabaster 暖岩**、**白昼冷晶**、**暖白画册**，外加 **跟随宿主（`host`）** 模式一键让位给其他主题包。
- **Ch29 全站原生语义换肤**：针对 DSH `0.3.0` 原生语义属性（侧栏会话列表与活跃光刃 `[data-row-key]`、思考/步骤卡 `[data-step-process]` / `[data-turn-process]`、工具调用卡 `[data-tool]`、权限审批卡 `[data-approval-key]`、代码块/表格/引用）提供克制的烟熏玻璃光学质感与微图标动效；支持 5 档工业强调色、3 档圆角、3 种用户消息气泡（`经典` / `棱镜流光` / `极光柔晕`）、正文/代码字体与连字、中文阅读韵律优化。
- **Prism Dock v3 双栏控制中心（`Ctrl+Alt+O`）**：基于 Shadow-DOM 隔离的瑞士光学工作台，左侧 6 分区导航（`外观光学` / `壁纸工坊` / `动效与流光` / `工作台交互` / `桌宠与遥测` / `系统与兼容`），内置实时光学标本预览卡、色板色卡、强调色点阵、自定义 CSS 热编辑器、多插件冲突诊断与配置 JSON 导入/导出。

### 2. 1:1 WebGL2 物理上下文药水瓶与紧凑会话遥测 HUD
- **直接绑定 DSH 底部统计栏（`[data-composer-dock]`）**：外覆烟熏玻璃光学胶囊，点击底部任意统计项（轮步/速度、Token/缓存、上下文占比）即弹出统一紧凑横卡；按住 **`Shift + 左键`** 可随时直通 DSH 原生弹窗。
- **左侧贯通式 WebGL2 `#version 300 es` 物理药水瓶**：`94×204` 硼硅玻璃管、3D 椭圆液面、3 倍频 FBM 电离等离子体、24 节点浅水波 + 重力摆、上升气泡与滴落水珠、动态激光 Token 刻度尺；支持戳瓶/拖拽标题栏晃动，静止自动 `0fps` 休眠，无 WebGL2 环境自动 2D 降级。
- **右侧紧凑瑞士仪表盘**：
  - 顶部单行标题 + 试管/长条切换 + 一键 **`✦ 压缩`（`/compact`）** 填入/复制。
  - 当前活跃模型发光标识 + 3 段上下文构成条（`系统 / 消息 / 工具`，区分固定的 85% 容量警戒线与个人提醒线，相同值合并显示，悬停高亮对应水瓶分层）。
  - **三列单行指标卡**：**速度**（`tok/s` + 轮步）、**延迟**（DSH `0.3.0` `sessionStats` 真实 `TTFT` + 模型/工具耗时）、**缓存**（点击在「会话平均 / 最近单次」命中率间切换）。
  - 底部 **会话用量** 双进度条 + 内联 **`[ 本会话 | 全部 ]`** 分段切换，可按 `全部 / 30 天 / 7 天 / 今天` 聚合本机全部会话并一键跳转。

### 3. 统一模型选择器与 9 套品牌专属 120fps 推理滑块
- **单层烟熏玻璃模型面板**：原生适配 DSH `0.3.0` CSS 锚定 `[data-model-menu]` 与空模型初始选择面板，内置多词模糊搜索、滚轮横向滚动供应商胶囊、品牌 SVG 图标与自动视口避让。
- **9 套模型家族专属推理滑块**（按模型名称优先识别，完美兼容中转站/聚合分组；拖拽采用纯 GPU 1:1 对向平移剪裁，丝滑无卡顿）：
  - **Gemini**（Google 四色彩虹棱镜光谱 + 四角星芒）
  - **Claude**（Ultracode 6 行像素矩阵抖动 + 竖槽握柄）
  - **DeepSeek**（深海焦散水波 + 荧光微气泡）
  - **Xiaomi / MiMo**（澎湃橙光速流线 + 橙点胶囊）
  - **Qwen**（紫青双螺旋星轨）
  - **OpenAI / GPT**（翡翠声波律动柱 + 双刻痕游标）
  - **Kimi**（冷月潮汐 + 月晕微尘）
  - **GLM 智谱**（皇家蓝晶体切面 + 菱形棱镜）
  - **其他模型**（经典蓝紫星云 + 22 颗流动星尘）
- 自动检测并优雅退让 `dsh-codex-effort-slider`。

### 4. 按需右上角体积光概览浮卡
- 默认按需出现（`自动` / `始终显示` / `关闭`）：空白对话零打扰，会话产生子智能体、后台任务或产物文档时从右侧滑入；集成到 DSH 原生顶栏控制位可一键开关。
- 具备体积光效与运行态流光呼吸；展开 DSH `0.3.0` DockKit 右侧边栏（`[data-sidebar-right-open]`）或窄屏时自动退让不遮挡。

### 5. 壁纸工坊 v2（5 区 Mica 取色、12 图本地库与沉浸鉴赏）
- 支持静态图（`JPG / PNG / WebP / GIF / AVIF`）与动态视频（`MP4 / WebM`），升级至 **12 项 IndexedDB 本地缩略图壁纸库**，并兼容宿主只读 HTTP Range 路由（`/api/dsh-obsidian-prism/wallpapers`，匿名访问 + 防目录穿越）。
- **L1 5-Zone Mica 自动取色**：`30×17` 离屏采样推导 APCA 安全对比度的侧栏/输入框/胶囊浸染变量，窗口失焦自动 `0fps` 暂停视频。
- **一键壁纸鉴赏模式（`Alt + Shift + W`）**：隐藏前景界面纯净赏图，按 `Esc` 或点击任意处秒回。

### 6. 划词批注篮、对话右键菜单与 2× HiDPI 分享卡片
- **划词批注篮**：在对话正文中划选任意文本，浮现轻量操作胶囊，可将多条带编号（`①②③…`）修改批注收进右下角批注篮，一键整理成修订指令填入输入框，或直接快速引用。
- **增强对话右键菜单**：在消息/气泡/代码块上右键提供复制选区、复制代码块、复制全文、加入批注、快速引用与 **导出分享卡片**（按住 **`Shift + 右键`** 保留系统原版右键菜单）。
- **2× HiDPI PNG 分享卡片**：纯原生 Canvas 2D 渲染（零外部依赖），支持黑曜石 / 暖岩 / 瓷白三套主题，一键复制到剪贴板或下载高清 PNG。

### 7. 丝绒流式渐显、会话防丢守卫与通用多插件防冲突引擎
- **丝绒流式与阅读增强**：`CSS.highlights` 五级水墨渐显（52ms 合并批处理，严格限定在活跃 `[data-streaming]` / `[data-chat-running]` 内）、思考折叠体丝滑展开、长代码块（`>= 48` 行）一键折叠。
- **实用守卫与交互**：跨重启草稿自动保存（`session-guards`）、上下文个人阈值（默认 85%，可关闭） `/compact` 提醒胶囊、中键丝滑自动滚屏、严格输入焦点防抢占、低电量自动省电（壁纸视频、波纹与桌宠同步暂停，充电恢复）。
- **桌面宠物协同**：自动识别 [`PC2005-cloud/dsh-pet`](https://github.com/PC2005-cloud/dsh-pet)（`petApi7340`）并自动退让，内置自由浮动像素宠物默认关闭。
- **通用多插件共存与冲突守卫**：
  - 零全局顶层词法声明，原生兼容 DSH `0.3.0` `MainScriptRealm` 经典脚本域与 `dsh-unlag` 热重建。
  - 自动识别 **`dsh-theme-cyrene`（昔涟印象）**（保留开屏、品牌花标、对话水印、`♪` 音符与粉色流光思考文案，快捷键自动错开为 `Ctrl+Alt+Shift+X`）、**`@michengai/dsh-codex-ui`**（自动避免双重高斯模糊）、**`dsh-codex-effort-slider`**、**`dsh-pet`**、**`dsh-better-sidebar`**、**`dsh-motion`**、**`dsh-unlag`**、**`dsh-context`** 及未知第三方皮肤，支持 `智能共存` / `宿主优先` / `棱镜优先` 三档策略与一键修复。

> **设计克制与明确裁剪项**：
> - 元素周期表模型选择器（Periodic Model Picker）未纳入移植，保持 DSH 模型切换简洁高效。
> - 底部彩虹地平线极光条已按视觉克制原则永久移除。
> - 严守零外部运行时依赖、零 `:has()` 性能陷阱、零原始 HTML 注入，所有样式严格限定在 `html[data-dsh-prism="on"]` 下，关闭即 100% 无损还原。

---

## 本地开发与安装到 DSH

### 1. 构建与自动化验收（需要 Node.js >= 20）

```bash
npm run verify
```

内置自动化回归测试（涵盖配置校验、CSS 零 `:has()` / 圆角安全契约、DSH `0.3.0` `MainScriptRealm` 与昔涟同域加载、WebGL2 物理水瓶、9 套品牌滑块、多插件冲突检测、Mica 取色、批注与分享卡片渲染、无损卸载等）。

### 2. 安装到 DSH Desktop Profile

```bash
# 直接从 GitHub 安装
dsh plugin --profile desktop add github:Lumid0uce/dsh-obsidian-prism

# 或本地克隆后软链调试
dsh plugin --profile desktop add <你的本地路径>/dsh-obsidian-prism
```

修改本地源码后，刷新 DSH 页面（`Ctrl+R`）即可完整重载 Prism 客户端，无需重启 DSH；Prism
会先请求宿主热替换，成功后再刷新页面。
页面离开时会先清理 Prism 的监听器与浮层，再在新页面重新挂载全部模块。需要替换宿主端
Cordis 路由或运行时插件时，打开 Prism Dock → **系统** → **热重载 DSH 插件**（或点击
`dsh-unlag` 刷新按钮）；若宿主报告仍有待重启插件，则仅这些插件需要重新打开应用。

---

## 快捷键与使用

- **`Ctrl + Alt + O`**：打开 / 收起 **Prism Dock v3 控制中心**
- **`Ctrl + Alt + Shift + X`**：一键无损开关黑曜棱镜（与昔涟的 `Ctrl + Alt + X` 互不冲突；也支持 URL 参数 `?prism=off` 应急关闭）
- **`Alt + Shift + W`**：进入 / 退出 **壁纸纯净鉴赏模式**（`Esc` 退出）
- **`Shift + 左键点击底部统计栏`**：直通 DSH 原生会话统计/上下文弹窗
- **`Shift + 右键点击对话区`**：打开浏览器/系统原版右键菜单
- 也可在 DSH 的 **设置 → 通用 → 显示**（DSH `0.3.0`）中直接开关主题、切换调色板或打开 Prism Dock 控制面板。

---

## 开源协议

本项目遵循 **GNU General Public License v3.0 (`GPL-3.0-only`)**。任何二次修改或再分发须保持 GPL-3.0 开源并完整保留 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

- preview.115: Context Vial quota layer (optional five-hour/weekly windows, fail-open).

- preview.115: tone-aware inline Diff and transient Omni preview feedback.

- preview.115: Side Stage line annotations and safe panel discovery.

- Preview.115: local persistence for the existing Periodic Model Grid preference.
