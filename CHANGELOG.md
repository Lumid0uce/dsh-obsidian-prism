# Changelog

All notable changes to dsh-obsidian-prism will be documented in this file.

## [1.2.23] - 2027-01-02 (思考过程闪烁根治、超长会话流式性能优化与 Node 22 CI 稳定性加固)

- **根治流式思考过程闪烁与跳动（`workbench-enhancer.js`, `workbench.css`, `chat-file-chips.js`, `codex-flow.js`, `test/streaming-stability-perf.test.mjs`）**：
  - 将 `[data-variant="think"]`、`[data-step-process]`、`[data-step-process-body]`、`[data-tool]`、`[data-program-call]` 纳入流式平滑输出跳过范围（`STREAM_SKIP_SEL`），并为 `enqueueElementText` 与大段新增文本节点（`> 48` 字符）加入防重复回放守卫，彻底消除流式思考正文被从头反复改写导致的字块闪烁。
  - 修复展开思考框内部透明 `sticky` 标题行在正文滚动时与上方文字重叠透字问题（步骤正文内改为 `position: static`，外部思考头补充半透底板），并将活跃图标脉冲动画 `@keyframes op-cf-live-icon-pulse` 由每帧触发主线程光栅化的 `filter: drop-shadow(...)` 改为纯 GPU 合成 `opacity`，同时移除实时流式思考正文上的冗余入场动画。
  - 实时思考与流式输出期间跳过内部行内 `<code>` 文件芯片改写，待思考/流式结束后再通过脏子树精准补扫，避免 React 流式重排反复拆装节点引起闪动。
- **超长多步流式会话全链路性能优化（`workbench-enhancer.js`, `surfaces.css`, `chat-file-chips.js`, `codex-flow.js`, `overview-card.js`, `pixel-mascots.js`, `omni-preview.js`, `markdown-st-guard.js`, `visual-accents.js`, `overlay-scrollbar.js`）**：
  - **解除整页级 `MutationObserver` 风暴**：`codex-flow.js`、`pixel-mascots.js`、`visual-accents.js` 与 `workbench-enhancer.js` 在流式正文更新与底部运行状态计时条跳动时执行 O(1) 快速跳过；`chat-file-chips.js`、`codex-flow.js` 引入 WeakMap 已结算缓存（`cfcCodePosCache` / `settledToolCache` / `settledThinkCache`）与脏子树增量扫描，并将 `scan()` 直接执行时的冗余防抖定时器即时清理。
  - **消除历史全量重扫与高频重排**：修复 `markdown-st-guard.js` 误把父节点内全部历史 `<del>` 反复重扫的问题；`omni-preview.js` 不再因裸行内 `<code>` 触发整文档全量扫描；`overview-card.js` 对高频 `sessions.list`/`jobs.state` 推送增加 `260ms` 首尾节流（保持右侧栏状态 `0ms` 即时响应）；`overlay-scrollbar.js` 对长会话滚动容器增加迟滞阈值（`>= 10000px` / `<= 8000px`）动态标记 `data-op-scroll-heavy="1"`，在超长对话与省电模式下暂停高开销的非合成 `animation-timeline: scroll()` 顶部渐隐蒙版动画。
- **Node 22 CI 稳定性与测试清理加固（`overview-card.js`, `test/calm-background-jobs.test.mjs`, `.github/workflows/ci.yml`）**：
  - 修复 `test/calm-background-jobs.test.mjs` 使用非法语言键 `'zh'` 导致英文运行环境下回落英文文案失败，以及旧版 `t.after()` 清理顺序触发 `overview-card.js` `dispose()` 在释放 `pollTimer` 前抛错从而挂起 CI 进程的问题。
  - 重排 `overview-card.js` `dispose()` 优先清理全部定时器/动画帧并守卫全局 `window`/`document` 监听卸载；为 `.github/workflows/ci.yml` 的 `verify` 作业设置 `timeout-minutes: 10`。

## [1.2.22] - 2027-01-02 (提问/审核/审批卡片全局材质光边统一、后台命令轻概览胶囊与任务管理器自动弹出抑制)

- **提问 / 计划审核 / 权限审批与 Action 卡片材质与动效全局统一（`surfaces.css`, `wallpaper-optics.css`, `controls.css`, `prism-rim.js`, `test/ui-material-motion-unity.test.mjs`, `test/prism-rim.test.mjs`）**：
  - 将 DSH 原生提问卡片（`[data-question-key] > section`）、计划审核卡（`[data-plan-review-key] > section`）、权限审批卡（`[data-approval-key] > [class*="_card"]`，同时修复原先误作用到外层留白容器的问题）以及对话内 Action Card（`section[data-action-card]`）全面对齐 `[data-composer-card]` 的半透磨砂玻璃、顶边高光发丝线、壁纸自适应提色（深浅双态）与昔涟协调。
  - 统一提问卡片内部选项行悬停/选中态、数字键帽、`推荐` 徽章、多选复选框、自定义答案输入区、顶部警示条与底部主/描边按钮质感；接入 `RIM_TAKEOVER_SEL` 指针跟随无裁切光学棱镜光边与全站 `scale` 弹簧按压回弹动效。
- **后台命令轻概览胶囊与任务管理器自动弹出抑制（`overview-card.js`, `overview-card.css`, `wallpaper-optics.css`, `controls.css`, `config-schema.js`, `state.js`, `studio-panel.js`, `dock-tools.js`, `i18n.js`, `test/calm-background-jobs.test.mjs`）**：
  - 新增 `calmBackgroundJobs`（默认开启，位于 Prism Dock → **工作台**「后台命令轻概览（抑制任务管理器弹窗）」）：当后台命令或子代理触发非手动的右侧栏「任务管理」自动弹出时即时收起（保留所有手动点击打开、文件预览/终端及其他已展开侧栏会话不受影响），改为在右上角平滑滑出 `264px` 紧凑磨砂胶囊（`#dsh-prism-bg-job-pill`）展示实时运行命令与条数。
  - 支持点击卡片/「查看概览」展开轻量概览卡、点「任务管理」按需显式打开右侧栏、点 `×` 静音本批任务（有新后台命令启动时自动再次唤醒），命令完成后短暂显示绿点完成态 `2.8s` 自动收起，并在概览卡、右侧栏或 Prism Dock 打开时自动礼让隐藏。

## [1.2.21] - 2027-01-01 (对话文件芯片跨目录解析、MSYS2 路径与 `.gitignore` 构建产物回退修复)

- **对话文件芯片跨工作区与构建产物解析修复（`chat-file-chips.js`, `test/chat-file-chips.test.mjs`）**：
  - **Git Bash / MSYS2 盘符路径识别**：在 Windows 会话上下文中自动识别并规范化工具调用与芯片中的 `/e/...`、`/c/...` 盘符路径（按 `cwd` 区分本机 Windows 与 SSH 远程 Linux 会话，严格过滤 URL、UNC 与中间路径段）。
  - **修复 JSON `\n`/`\r`/`\t` 转义污染与项目根提升**：拆分 JSON 双反斜杠与常规单反斜杠路径提取逻辑，遇到单个控制转义立即截断并继续捕获后续路径；扩展项目根边界识别（`.deploy`、`.github`、`.vscode`、`.venv*`、`dist`、`build`、`frontend`、`backend`、`vendor`），并将 `roots`/`files`/`dirs` 与历史扫描预算分别扩容至 `40`/`160`/`64`/`360 KB`。
  - **解除外部根目录探测饥饿瓶颈**：`resolveViaRemote` 对 `memoryHints.files` 与 `directRoots` 的外部根目录探测从前 `2` 个扩展至前 `20` 个（并行批次 `stat`），避免部署汇报中包含大量远程路径时淹没本机项目目录。
  - **`.gitignore` 构建产物回退搜索与敏感路径加固**：当 `workspaceFiles.search(..., { respectGitignore: true })` 与 `fileReferences.list` 均未命中时，自动回退一次 `respectGitignore: false`（仍排除 `node_modules`/`.git`/`.venv`/`__pycache__` 等目录）以定位 `dist/` 等构建产物；修复 `addMemoryPathHint` 中被拦截的敏感文件（如 `.env`）回落写入 `roots`/`dirs` 的隐患。

## [1.2.20] - 2027-01-01 (平滑光标居中与软换行精修、全仓库安全/生命周期/WebGL/C# WGC 桥接深度审查加固)

- **输入框平滑光标与软换行精准对齐（`smooth-caret.js`, `test/phase2-motion.test.mjs`，感谢 `@G0dAlex` 贡献 PR #20）**：
  - 修复空输入框与空段落光标偏高 3px 与零内边距错位问题，按首行行高垂直居中并正确计入边框与 `currentCSSZoom` 缩放换算；限制光标高度时先保持文字中心再按滚动容器裁剪。
  - 针对 Chromium 拆分的独立 `\n` 文本节点读取独立 Range，修复连续 `Shift+Enter` 软换行后光标卡在上一行或重复下移问题。
- **全仓库安全、宿主生命周期、Cordis 4.3 兼容与 WebGL/CSS 竞态修复（`src/host/*`, `src/client/*`, `tools/wgc-scene-bridge/*.cs`, `test/review-regressions.test.mjs`）**：
  - **AI 提示词优化器与 SSRF 加固**：修复吐司插值占位符（`{sec}` / `{reason}` / `{err}`）未替换问题；拦截 IPv4-mapped IPv6 十六进制写法、完整 `fe80::/10` 链路本地、组播及非 `.1` 回环地址；响应流断开时及时中止上游 LLM 请求，设置卡片拆分状态刷新与保存/测速中止槽位防止竞态，配置写入改走 `writeFileAtomicSync`。
  - **Wallpaper Engine 宿主运行器与 C# WGC 桥接器**：替换/导入 DLC 前自动停止运行中桥接进程防止文件锁冲突；修复 `stop()` 死等 `waitBridgeReady()`、`connectLoopbackWebSocket` 远端 Close 帧回调、并发 `bake()` 竞态、`target_closed` 清理以及 `wallpaper-we-ui.js` 状态事件异常；C# 桥接器修复 `BakeRecorder` 失败残留 `.part.mp4`、`CaptureSourceRouter` 切源失败清理、`MediaFoundationEncoder` D3D11 设备代际重绑与释放锁竞态、`Program.cs` 切场景 CTS 释放顺序及 `WgcCapturer.ResetFrameState()` 时间戳重置（已通过 `.NET 8` Windows Actions 实编译校验）。
  - **Cordis 4.3 严格代理兼容与渲染/安全修复**：`todo-inline`、`header-bar`、`overview-card`、`model-picker`、`session-telemetry`、`settings-rows` 安全兜底 Cordis 4.3 `ctx.slots` 抛错并正确释放 `ForkScope`；修复 `tokens.css` 失效选择器 `motion="expressive"` → `ultra` 及 `wallpaper-optics.css` 无效 `:is(... ::after)` 规则；修复远程 `file://host/share` UNC 拦截、`dsh-client-ui-aqua` 冲突识别、WebGL `contextlost`/`contextrestored`、省电/降动效清理、壁纸鉴赏模式同点击误退出等 22 项回归缺陷。

## [1.2.19] - 2027-01-01 (AI 极速上下文提示词优化、原地镜像流式改写与草稿/密钥安全加固)

- **AI 极速提示词优化与双层上下文感知（`src/host/prompt-enhancer.js`, `src/host/index.js`, `src/client/features/prompt-enhancer.js`, `prompt-enhancer-ui.js`, `prompt-enhancer.css`, `studio-panel.js`, `config-schema.js`, `i18n.js`）**：
  - **零配置直连 DSH 原生模型 + 可选自定义 API**：新增受鉴权保护的 `/api/dsh-obsidian-prism/prompt-enhancer/*` 路由（`auth: 'required'`、跨站 403、Host `connection` 回退与 SSRF 防护）；默认直连 DSH `ctx.llm` 自动按名称挑选低延迟快速模型并请求最低推理档位（关闭深度思考、零工具、2 分钟按语言隔离 LRU 缓存）；同时支持自定义 OpenAI 兼容 / Anthropic / Gemini 端点及本机回环转发，密钥以 `0o600` 仅保存在宿主配置中。
  - **真实会话上下文与改动文件感知**：宿主端按实际对话轮次读取可见 `user/message`、`assistant/message` 与压缩摘要，并通过 `tool/result` 的 `toolCallId` 精确配对工作区内成功写入及 `apply_patch` 改动文件路径（过滤失败、中止与越界路径）；关闭上下文后客户端与宿主均不附带历史内容。
  - **原地镜像流式体验 + 全程草稿保护（感谢 `@G0dAlex` 贡献 PR #18 & PR #19）**：默认启用 AI 改写并保留已保存的本地模板偏好；流式改写通过像素级对齐的 `.op-pe-stream` 镜像层在输入框内实时展示全文并平滑撑高，**仅在收到完整结果且原稿未变时才原子写入编辑器一次**，彻底杜绝半成品污染自动保存、IME 组字冲突或误按 `Enter` 提交隐藏草稿；支持 `Esc` / 点击继续编辑 / 切会话立即取消并保留原稿、一键撤回以及离线/断连按确认偏好自动回退本地模板。
  - **Prism Dock 统一配置卡片与密钥隔离**：在 Prism Dock → 工作台接入磨砂质感 AI 提示词优化配置卡片（支持切换推理通道、选择或自动推荐模型、配置上下文轮数、开关自动回退与实时连接测试），右键折耳可直接打开并滚动聚焦该配置卡；更换自定义 API 地址或协议时强制解绑旧密钥并支持手动清除已存密钥。
- **CI 与回归测试强化（`.github/workflows/ci.yml`, `test/prompt-enhancer-*.test.mjs`, `test/we-host-engine.test.mjs`，感谢 `@G0dAlex`）**：
  - CI 安装 `jsdom` 开发依赖以执行全部 DOM 回归用例；隔离 Steam 探测夹具防止本机已安装库干扰；新增 57 项提示词优化器专项回归测试（全量 511 项单元测试全部通过）。

## [1.2.18] - 2026-12-31 (Wallpaper 引擎专区全套落地与 Antigravity 右侧分栏展开 Prism Dock v3)

- **Wallpaper 引擎专区（Steam 431960 创意工坊 + WGC 实时动态场景 + 烘焙与参数定制，`src/host/we-steam.js`, `we-properties.js`, `we-dlc.js`, `we-scene-runner.js`, `src/client/features/wallpaper-live-scene.js`, `wallpaper-we-ui.js`, `tools/wgc-scene-bridge/*`, `scripts/build-we-dlc.mjs`, `.github/workflows/build-we-dlc.yml`）**：
  - **宿主端零依赖引擎**：挂载受 DSH 鉴权保护的 `/api/dsh-obsidian-prism/we/*` 路由（含 `auth: 'required'`、跨站 403、NTFS ADS / ZipSlip / SHA-256 校验）；自动检测并扫描 Steam Wallpaper Engine 创意工坊目录（`431960`），原生解析与写回 `project.json` 动态场景参数（支持 `condition` 表达式联动与恢复默认），内置零依赖 `wallpaper-scene-engine` 扩展包管理器（支持一键在线拉取、本地 ZIP 导入、安全卸载）与离屏 WGC 场景桥接进程管理器（支持运行态控制、静音、暂停恢复与离线烘焙视频）。
  - **客户端 WebCodecs 实时舞台与专区 UI**：接入 `/stream?token=` 10 字节头 Annex-B H.264 WebCodecs 实时解码管线，支持壁纸封面零黑屏交叉淡入、指针位置归一化透传（`nx/ny`）、`1800ms` 节流 Mica/OKLCH 视觉 DNA 取色联动与失焦低功耗休眠；在 Prism Dock 壁纸页新增「Wallpaper 引擎专区」卡片，支持视频壁纸零扩展包直用、工坊筛选搜索、实时场景启动/烘焙以及动态场景参数面板。
  - **GPL-3.0 C# WGC 桥接源码与 Actions 自动打包**：完整移植上游 `tools/wgc-scene-bridge/` 全部 22 份 C# 源码并保留 GPL-3.0 声明与 `THIRD_PARTY_NOTICES.md` 归属；新增 `.github/workflows/build-we-dlc.yml` 在发布正式版时自动编译 `win-x64` 自包含单文件桥接器并上传 `wallpaper-scene-engine-v1.1.0.zip` 与 `.sha256` 至 Release 资产。
- **Prism Dock v3 右侧分栏展开重做与全局光学材质统一（`studio-panel.js`, `state.js`, `config-schema.js`, `header-bar.js`, `dock-tools.js`, `overview-card.css`, `i18n.js`）**：
  - **点击右上角 `△` 右侧整高展开**：默认改为右侧分栏展开模式（旧配置中保存的 `studioPlacement: "center"` 首次加载自动一次性迁移至右侧，后续手动改回居中仍完整保留）；展开时整高贴合右边缘并将 DSH 对话流、顶栏、底部输入框与像素桌宠平滑左推不遮挡，拖拽左边界实时同步缩放，右上角 `△` 同步亮起激活边框并自动避让悬浮总览卡。
  - **固定分栏 ⇄ 悬浮抽屉与顶部 4 工具按钮**：顶栏新增 1px 棱镜顶光与 4 枚单色工具按钮——`☾/☀` 直连宿主 `theme.setTheme` 一键切换明暗、`📌` 一键切换固定右侧分栏（推开对话区）⇄ 右侧悬浮抽屉（点击外部自动滑回右侧收起）、`👁` 幽灵透视预览、`✕` 关闭；搜索行内置动态 `已改 N` 筛选与单条/全部一键还原；外观页顶部升级为全宽矢量主题大图展示卡（Classic Obsidian 与 Borealis）与 `01 / ...` 瑞士编号分区；最右侧 `44px` 图标轨升级为 6 枚分类图标与底部快捷 `+` 入口。
  - **全局磨砂卡片质感统一**：右侧面板壳体与内部一/二级卡片全部接入全局光学与壁纸磨砂令牌（`--op-popover` / `--op-surface-1/2` / `--op-wp-glass-rgb` / `--op-blur-chrome` / `--op-radius-md` / `--op-specular`），消除图标轨与嵌套子卡双层叠黑，在深浅色、壁纸与多套主题下均与侧栏、输入框、引导卡及浮层保持一致通透质感。

## [1.2.17] - 2026-12-31 (上游 v1.1.7 特性合流：侧栏定位当前会话、全键盘模型选择器、首页模型分组阶梯、银白/阵营光边、顶栏图标和谐与 NTFS ADS 安全封堵)

- **侧边栏一键「定位当前对话与项目」（`sidebar-locate.js`, `sidebar-locate.css`, `test/sidebar-locate.test.mjs`，对应上游 `#590`）**：
  - 在 DSH 左侧栏项目工具条（`[data-sidebar-workspace-header]`）旁新增紧凑瞄准定位按钮并绑定全局快捷键 `Alt+Shift+G`（零 React 节点搬运，窄轨与展开搜索态自动隐退）。
  - 自动识别当前激活会话及所属嵌套项目树，按需展开折叠项目与「展开其余 N 个会话」分页（绝不误点收起），平滑滚动居中并触发 `1.3s` 棱镜高亮脉冲。
- **模型选择器全键盘操作与推理滑块加固（`model-picker.js`, `model-picker.css`, `slider-themes.js`, `test/model-picker-keyboard.test.mjs`, `test/effort-slider-upstream.test.mjs`，对应上游 `#458` / `#555` / `#572` / `#573` / `#593`）**：
  - 新增 `Alt+Shift+M`（及未冲突时 `Ctrl+/`）快捷呼出模型选择器；支持列表与 2 列周期表网格下 **`↑/↓`** 选模型、**`←/→`**（非空搜索时用 **`Shift+←/→`** 保留光标移动）实时拨动推理滑块、**`[/]`** 切供应商、**`Enter`** 一键确认关闭并返焦输入框，底部附带紧凑键盘提示条。
  - 9 套品牌滑块与模型选择器全面补齐 **`ultra` 档位**（高于 `max`）与**裸中文 `无|無`** 档位后缀识别（排除「无限 / 无线 / 无损」误判）；修复 `ambientIntensity = 0` 轨道不可见问题；写入 `effortMemoryMap` 前先重读并合并最新存储防止跨视图互相覆盖；锁定滑块坞站高度并延迟模糊暂停消除切档闪烁。
- **首页用量仪表盘：按基座模型分组 + OKLCH 档位阶梯（`home-dashboard.js`, `home-dashboard.css`, `test/home-dashboard-grouping.test.mjs`，对应上游 `PR #574`）**：
  - 新增 `groupHomeModels()`，自动合并同一基座模型的不同推理档位与别名（`Extra High`/`XHigh`/`extra`、`Medium`/`Med`、`Minimal`/`Min`、`无`/`無`/`None`、`Ultra`/`Max`），防 `__proto__` 污染且精确保持用量与加权缓存命中率；多档位模型点击展开 OKLCH 渐变阶梯条并支持按基座或单档位联动筛选每日柱图。
- **光边防漂移、纯银白/阵营色彩预设、顶栏第三方图标和谐与排版阅读细节（`prism-rim.js`, `header-bar.js`, `overview-card.css`, `turn-outline.js`, `reading-nav.js`, `config-schema.js`, `state.js`, `studio-panel.js`, `i18n.js`, `tokens.css`, `surfaces.css`, `workbench.css`，对应上游 `#599` / `#543` / `#552` / `#559` / `#600`）**：
  - 修复可滚动长菜单（模型菜单、`+` 菜单、右键菜单）向下滚动时光边画布随内容上漂横切错位的问题（被动 `scroll` 监听 + `translate3d` 锁死可视视口）。
  - 新增 **光边色彩风格（`prismRimTone`：`棱镜虹彩 / 纯银白玻璃 / 跟随模型阵营`）**、三档光边强度（`关闭 / 柔和 / 灵动`，向下兼容布尔 `prismRim`）与 **加载动效色调（`spinnerTone`：`跟随强调色 / 棱镜虹彩 / 跟随模型阵营 / 素雅单色`）**，自动同步 8 大模型阵营 `data-dsh-prism-camp`。
  - 新增 **顶栏插件图标和谐（`titlebarIconBlend`：`关闭 / 柔和 / 单色`）**，精准识别顶栏第三方彩色插件按钮，静置降噪和谐、悬停/聚焦/展开平滑还原原色。
  - 新增 **正文字号（`chatFontSize` 含 `18px`）** 与 **正文字重（`chatFontWeight`）** 且「默认」态零覆写保护自定义 CSS；大纲触发按钮在 `< 4` 轮短对话自动隐藏（`Alt+Shift+L` 随时可唤出）；切会话未手动上翻时智能贴底；展开步骤/工具长标题自然换行；灯箱毛玻璃防开关闪烁。
- **Windows NTFS ADS 非盘符冒号安全封堵与吐司区分（`src/host/index.js`, `omni-preview.js`, `non-git-diff.js`, `chat-file-chips.js`, `test/ntfs-ads-security.test.mjs`，对应上游 `#613`）**：
  - 在宿主壁纸路由、Omni 预览、非 Git Diff 与对话文件芯片四处路径守卫统一拦截非盘符段冒号（`:stream` / `::$DATA` / `C:img.png` / 百分号编码绕过）与尾部点/空格混淆，保留 `:line:col` 行号芯片功能，并在吐司中明确区分「安全策略已拦截该路径」与「未找到文件」。
- **插件市场实机截图清单（`screenshots.json`）**：
  - 新增符合 `awesome-dsh-plugin` 规范的 `screenshots.json`，声明全部 8 张真实 Chromium 渲染 WebP 实机预览图。

## [1.2.16] - 2026-12-30 (Antigravity 极简思考轨迹、对话内嵌任务卡双模式与文件芯片秒开优化)

- **Antigravity 极简思考与执行轨迹（`codex-flow.js`, `workbench.css`, `wallpaper-optics.css`, `config-schema.js`, `studio-panel.js`, `i18n.js`, `test/thinking-flow.test.mjs`）**：
  - 在 Prism Studio → **工作台** 新增「思考与执行轨迹样式」（`thinkingFlowStyle`），默认启用 `Antigravity 极简轨迹`，随时可一键切回 `DSH 原生卡片`，完整保留 100% DSH 原生 SVG 图标且零 React DOM 节点搬运。
  - **流式思考智能展开与紧凑收拢**：实时思考自动展开并显示中文计时徽章 `正在思考 · N 秒`，思考结束后自动定格为 `思考了 N 秒` 并收拢为极简单行 `[DSH图标] 思考 [思考了 N 秒]`（隐藏 DSH 截断英文原句预览），同时在 `MutationObserver` 同步阶段即时捕获 `<160ms` 短思考时长；只要手动点击过展开/收起即尊重用户意图。
  - **报错工具行高亮与壁纸可读性精修**：工具或程序调用失败时自动展开并打上 `执行失败` 中文徽章，深色壁纸下采用高对比浅珊瑚红文字配酒红半透磨砂外壳，并将嵌套的纯黑 `输出`（`_ioCard` / `ToolDetails`）同步改造成半透磨砂玻璃；亮壁纸下整体提亮思考、工具、步骤头与上下文注入行的前景亮度与柔阴影；新增可折叠 `过程图片 · N 张 ^` 横向缩略图条、行内右侧迷你缩略图与多图磨砂灯箱。
- **任务清单双模式：Antigravity 对话内嵌 ⇄ DSH 原生底部停靠 + 桌宠锚点修复（`todo-inline.js`, `todo-inline.css`, `pixel-mascots.js`, `test/todo-inline.test.mjs`）**：
  - 在 Prism Studio → **工作台** 新增独立开关「任务清单显示形式」（`todoDisplayMode`），支持随时在 `Antigravity 对话内嵌`（默认）与 `DSH 原生底部停靠` 之间切换。
  - **对话内嵌模式**：通过 DSH 官方 `conversation.input.dock` 槽位挂载无头桥接组件实时订阅 `useProjection('todos')`（即使原生面板默认折叠也能 100% 同步），在 AI 轮次头部旁挂出可点击进度胶囊 `[ ○ N/M 步 ]` / `[ ✓ N/N 步 ]`（进行中自动展开磨砂清单卡、全部完成后自动收成紧凑胶囊、支持手动切换并保留同会话多轮快照），同时纯 CSS 隐藏底部重复的原生 `TodoPanel`。
  - **原生底部模式融合与桌宠让位**：消除原生底部 `TodoPanel` 玻璃断层与宽度缩水问题（与输入框拉齐透明度/壁纸提色/宽度并增加 `8px` 呼吸间距，修复进行中脉冲光环左边缘裁切）；修复 `pixel-mascots.js` 的 `findQueuedRoofAnchor`，纳入 `[data-testid="todo-panel"]` 屋顶锚点与 `ResizeObserver` 动态重排，确保原生模式下桌宠稳稳站上任务卡顶边绝不压字。
- **对话文件芯片点击失灵修复与秒开优化（`chat-file-chips.js`, `chat-file-chips.css`, `test/chat-file-chips.test.mjs`, `test/chat-file-chips-dom.mjs`）**：
  - 修复文件芯片点击无反应与跨工作区（如 `~/.dsh/profiles/desktop`）及 `/compact` 压缩节点解析失败、壁纸暗色 `!important` 覆盖悬停/失效态以及 `sidebarRight.openResource()` 异常未捕获问题，并新增轻量级提示吐司 `#dsh-prism-chip-toast`。
  - 重排 `resolveViaRemote()` 探测顺序，将 `memoryHints.files` / `memoryHints.dirs` 与高置信跨工作区根目录的并发 O(1) `stat` 探测提前至全库 `workspaceFiles.search`（ripgrep）与 `fileReferences.list` 之前，并增强工具行 `[class*="_fileTargetLink"]` 与结构化参数路径提取，彻底消除点击已读取文件（如 `IMG optics.webp`）时 2–3 秒转圈。
- **社区与安全文档中英双语规范化（`.github/`）**：
  - 重整 `.github/CODE_OF_CONDUCT.md`、`.github/CONTRIBUTING.md`、`.github/SECURITY.md` 与 Issue/PR 模板为清晰的简体中文 + English 分区结构。

## [1.2.15] - 2026-12-30 (全局 UI 材质动效统一、遥测水瓶自适应配色、全仓深度性能优化与 README 宣传画廊)

- **上下文药水瓶与遥测浮卡（`#dsh-prism-pulse-popover`）全局配色与磨砂质感统一（`telemetry.css`, `wallpaper-optics.css`, `vial-core.js`, `session-telemetry.js`）**：
  - 将遥测浮卡内写死的冷蓝/青绿强调色替换为自适应 `--op-accent` / `--op-prism-cobalt` / `--op-prism-iris` / `--op-wp-*` 全局光学令牌，并统一为与输入框、`+` 菜单同档的半透磨砂玻璃材质（含多段对角高光、微透明内嵌 KPI 卡片与发丝边框）。
  - WebGL2 `#version 300 es` 3D 物理液柱与 Canvas 2D 降级渲染器均接入全局壁纸自适应色板与昔涟主题色（`u_useCustom` / `u_customA/B/C`），订阅 `dsh-prism-wp-optics-change` 实时同步液面、星尘与刻度配色，同时保留高占用（`>= 85%`）橙红警戒渐变。
- **全局 UI 材质、动效与交互体验严格统一（`tokens.css`, `controls.css`, `motion.css`, `surfaces.css`, `model-picker.css`, `overview-card.css`, `workbench.css`, `ux-enhancements.js`）**：
  - 建立三档玻璃模糊体系（`--op-blur-chrome` / `--op-blur-float` / `--op-blur-modal`）与四档统一动效时长曲线（`--op-motion-press` / `--op-motion-hover` / `--op-motion-panel` / `--op-motion-spring`），为全站按钮、模型选择器触发器及顶栏控件恢复「点击微缩 → 弹簧回弹」按压反馈动画。
  - 修复新会话 Hero 页左下角工作区/标准模式栏与 `+` 触发菜单重叠、短暂残留及玻璃不一致问题，并为第三方 CUWin `.wcu-composer-menu` 菜单补齐棱镜边缘光效与统一磨砂质感。
  - 修复 `[data-session-panel]` 会话面板打开后无法关闭的动画冲突：将进场动画严格限定于 `[data-session-panel][data-session-panel-motion="enter"]`，完整保留 DSH 原生退场动画与 React `onAnimationEnd` 卸载流程，同时保护 `[data-menu-phase="dismiss"|"replace"]` 菜单退场动效。
- **全代码库深度性能优化与 55 项回归审计加固（`scripts/build.mjs`, `src/host/index.js`, `src/client/features/*.js`, `src/client/styles/*.css`, `test/ui-material-motion-unity.test.mjs`）**：
  - 针对 GPU/WebGL/Canvas/rAF、DOM 观察器与流式渲染、客户端运行时与宿主壁纸路由（新增 `ETag` / `304 Not Modified`）、以及 CSS 绘制/显存占用进行四轮系统性优化；在 `scripts/build.mjs` 中新增零依赖安全 CSS 压缩器 `minifyCss()`，压缩内嵌样式体积约 20%。
  - 对优化改动完成 GPU/运行时（16 项）、DOM/观察器（28 项）、CSS/压缩器（11 项）三路全量审计并修复全部 55 处回归边界，新增 `test/ui-material-motion-unity.test.mjs` 回归锁定。
- **README 实机宣传画廊（`assets/screenshots/*.webp`, `README.md`, `README.en.md`）**：
  - 完全参照上游 `RMvdesi/obsidian-prism` 实机画廊版式，基于真实 Chromium 运行本插件源码渲染并新增 8 张轻量化 WebP 实机展示图（深/浅双色自动切换 `<picture>` Hero 首页封面、双态 Prism Studio 控制中心与主题画廊、Classic 四色扇形透视展板、Borealis 4×2 素烧陶瓷画室全览、概览卡与行内 Diff 实机流、WebGL2 物理药水瓶与 DeepSeek-V4.1-Flash Max / Gemini 3 Pro Max 推理滑块、以及壁纸工坊 v2 与像素桌宠小队特写）。

## [1.2.14] - 2026-12-30 (DSH 0.4.0-rc.2 全量适配、壁纸宿主路由鉴权加固与插件市场上架准备)

- **DSH `0.4.0-rc.2` 全量宿主契约适配（`tokens.css`, `surfaces.css`, `wallpaper-optics.css`, `context-annotations.js`, `overview-card.js`, `overlay-scrollbar.js`, `conv-aura.js`, `pixel-mascots.js`, `docs/host-compat/matrix.md`）**：
  - **设计令牌同步**：将已移除的 `--dsw-alias-state-business-error` 迁移至 `--dsw-alias-state-error-primary`（保留旧版回退）；映射新增的 macOS 侧栏淡出令牌（`--dsw-specific-sidebar-wash-top-clear` / `-bottom-clear`）、`--dsw-specific-sidebar-right-flash` 与 `--dsw-alias-trajectory-accent`。
  - **引用预览与原生划词引用浮条**：移除 `[data-quote-popover]` 的外层阴影规则以修复 `HoverCard` 内双层裁剪框；为 `dsh-message-quotes` 原生 `[data-selection-action-bar]` 统一磨砂胶囊外观（显式 `corner-shape: round !important`），并通过 `computeSelectionPillPosition()` 自动翻面/堆叠避让，确保 `#dsh-prism-sel-pill` 既不与原生引用条重叠也不遮挡选区正文。
  - **全局页面 `[data-global-panel]` 隔离与壁纸磨砂**：切入插件/市场/技能/自动化等全局页时，概览卡与悬浮滚动条自动隐藏并释放布局推移；为 `[data-global-panel]` 及粘性顶栏 `[class*="_pageBarWorkspace"]` 补齐磨砂底衬，同时为 `[data-presented-file]`、`[data-changed-files]`、`[data-plan-card]`、`[data-action-card]` 及菜单表面统一壁纸磨砂变量。
  - **队列停靠与原生会话面板适配**：`pixel-mascots.js` 直接锚定 `[data-queue-dock]` 顶缘；`conv-aura.js` 监听 `[data-session-panel-reserve]` 并在 `.op-conv-aura-host` 上直接补偿右侧边距，在不污染聊天流继承 CSS 变量的前提下铺满底部光效。
- **对话底部边缘渐隐与用户气泡统一微调（`surfaces.css`, `wallpaper-optics.css`）**：
  - 为激活桌宠时的底部羽化下限补充 56px 屋顶让位补偿，并统一所有用户消息气泡（含纯文本与带引用气泡）的选择器质感。
- **宿主 HTTP 路由安全加固与插件市场上架资产（`src/host/index.js`, `package.json`, `assets/icon-192.png`）**：
  - 将 `/api/dsh-obsidian-prism/wallpapers` 路由从 `auth: 'anonymous'` 切换为 `auth: 'required'`，全面接入 DSH 宿主 `webserver/authorize` 鉴权，并补充 `sec-fetch-site: cross-site` 拦截与旧版宿主 `connection.requestRejection` / `connection.admit` 纵深兜底；将 `engines.dsh` 升级至 `>=0.2.3`。
  - 新增 `assets/icon-192.png`（192×192 RGBA 位图图标）与专属回归测试集 `test/dsh-040-rc2-compat.test.mjs`。

## [1.2.13] - 2026-12-29 (设置页光学设计语言统一、对话边缘纯 Alpha 羽化渐隐重做与 PR #13 全部 10 项修复)

- **设置页全局设计语言统一（`studio-panel.js`, `settings-ui.css`, `surfaces.css`, `wallpaper-optics.css`, `i18n.js`）**：
  - **Prism Studio 面板**：Shadow DOM 样式全面接入宿主页继承的 `--op-*` / `--op-wp-*` 光学与壁纸变量，新增实时 `data-wp` / `data-glass` / `data-light` 联动；升级为烟熏磨砂玻璃外框与顶部高光发丝线、内凹式左侧导航轨与发光棱镜激活条、嵌入式搜索图标胶囊以及统一强调色开关与光学滑块，并将「工作台」标签页重构为 5 组清晰卡片（导航与总览、代码与审查、输入框与草稿、阅读与标注、遥测与性能）。
  - **DSH 原生设置弹窗（`[data-shortcut-modal="settings"]`）**：与 Prism Studio 1:1 统一为烟熏磨砂玻璃外壳、无缝内凹左栏、左侧发光激活条与壁纸磨砂卡片变量（`--dsw-alias-settings-card-fill` / `--dsw-alias-card-fill`），同时在通用 `[role="dialog"]` 规则中排除设置弹窗以避免高权重样式互相覆盖。
- **对话上下边缘纯 Alpha 羽化渐隐重做（`surfaces.css`, `wallpaper-optics.css`）**：
  - 彻底移除原先覆盖在壁纸上的 `ChatView > _frame::before` 与 `::after` 暗色模糊条带，消除 `对话 / 轨迹 / 上下文` 下方双层暗带断层以及输入框上方长期遮糊壁纸人物的违和横条。
  - 改用纯 CSS Scroll-Driven Animation（`animation-timeline: scroll(nearest block)`）在仅包裹对话正文的内层 `ChatView > _frame > _root` 上挂载精确尺寸（`H_viewport - H_composer`）的纯 Alpha 羽化蒙版：只有滚动文字自然淡入淡出、背后壁纸 100% 锐利无污染，同时保持输入框磨砂玻璃完整生效，并在 `_scroll` 重置自定义变量避免输入框增高触发正文全量重排；同步微调顶栏羽化幕（`136px`）与暗色壁纸表格对比度（`0.36` / 表头 `0.08`）。
- **合并 PR #13（Closes #12，感谢 `@Lmio44` 审计与修复）**：
  - **P0 修复与 CI 恢复**：将 `studio-panel.js` 中误绑为布尔开关的 `chromeMatch` 改为 `renderSegmented` 二段选择（`跟随侧边栏` / `跟随主画布`）并补齐双语文案；将 `test/v1212-audit-fixes.test.mjs`、`test/v1212-followup-fixes.test.mjs` 及 `test/settings-unification.test.mjs` 中的可选 `jsdom` 依赖均改为 `try/catch` 守卫，恢复零依赖 GitHub Actions CI 全绿。
  - **P1 修复（5 项）**：同步 `data-dsh-prism-wp-fit` 并在 `contain` 模式下将 `.op-wp-stage` 复位为 `inset: 0; width: 100%; height: 100%` 避免四周裁切 12px；修复 `wallpaper.js` `hydrateFromStorage()` 过期 Promise 竞态死锁，以及外部壁纸接管 / `prefers-reduced-motion` 切换时自动解绑 `pointermove` 并复位视差舞台；修复 `context-annotations.js` 首次切换会话 `/btw` 与浮层残留并兼容 `ctx.get('sidebarRight')` / `sessions.active`；升级 `chat-file-chips.js` 路径缓存记录 `statVerified` 并自动校验、失效回退至全路径重查。
  - **P2 修复（3 项）**：`sidebar-motion.js` 排除 `data-sidebar-right-open="0"` 与隐藏缓存对话窗格；`workbench-enhancer.js` 排除 `data-streaming="0"` / `data-chat-running="0"` 恢复长代码块折叠；`pixel-mascots.js` 星光酒馆打开期间实时跟随 `data-ds-dark-theme` 亮暗切换。

## [1.2.12] - 2026-12-29 (壁纸指针视差与独立开关、Issue #11 全量 26 项深度审计缺陷修复)

- **壁纸指针视差与独立开关（`wallpaper.js`, `workbench.css`, `wallpaper-optics.css`, `config-schema.js`, `state.js`, `studio-panel.js`, `dock-tools.js`, `i18n.js`）**：
  - 1:1 移植上游 GPU 反向纵深壁纸指针视差（独立合成舞台 `.op-wp-stage`，标准档 `4.5px` / 极致档 `6px` / 轻微档 `2.5px` 反向平滑平移、`scale(1.022)` 铺满防露边、`contain` 模式保持 `scale(1)`、`260ms ease-out` 阻尼），并在 **Prism Studio → 壁纸工坊** 新增 **「壁纸指针视差」** 开关（`wallpaperParallax`，支持 Dock 检索「视差 / parallax」）。
  - 静置 0fps 零功耗，在关闭开关、动效关闭、系统减弱动态效果、省电模式、外部壁纸引擎接管、窗口失焦或后台隐藏时自动解绑 `pointermove` 并平滑回正。
- **P0 严重缺陷清零（fixes #11，感谢 `@Lmio44` 详尽审计）**：
  - **`codex-flow.js`**：`MutationObserver` 过滤自有节点增删并改为原地复用 `.op-cf-summary-pill` / `.op-cf-error-guard`，彻底消除 10Hz 永久 DOM 销毁重建死循环。
  - **`studio-panel.js`**：删除误粘贴的 200+ 行重复桌宠 CSS，恢复深色模式「登场角色」`.mascot-lineup` 暗底卡片并解决白底白字回归。
  - **`home-plaque.js`**：按住欣赏改为在 `window` 监听 `pointerup`/`pointercancel`/`blur`/`keyup` 并同步外部退出状态，彻底修复 `pointer-events: none` 导致欣赏模式卡死与按钮锁死。
  - *注（P0-4）*：概览卡隐藏原生大纲行（`rowOutline.btn.hidden = true`）为 `v1.0.18` 对齐 Antigravity 简洁概览的有意设计并受回归测试锁定，现已同步更新 Studio 提示文案明确说明通过 `Alt+Shift+L` 或左上角 `☰` 打开。
- **P1 高危缺陷全量修复（10/10）**：
  - **`strict-input-focus.js`**：放行 `#dsh-prism-sel-pill`、`#dsh-prism-ann-basket`、`#dsh-prism-ctx-menu`、`#dsh-prism-btw-drawer`、`#op-prism-artifacts`，开启防抢焦点不再误拦自家引用/批注/`/btw`/产物插入。
  - **`prism-rim.js` + `workbench.css`**：修复关闭 `studioComposer` 仍误注深色遮罩、以及关闭 `prismRim`/省电时新输入框丢失毛玻璃的双向控制漏洞，并收紧回车发送光扫目标判定防斜杠菜单与按钮误触。
  - **`wallpaper.js`**：增加单调递增 `mediaGen` 并发代数锁与 `hydrateFromStorage()` 合并去重，杜绝晚到异步读覆盖当前壁纸；修复 12 张壁纸全置顶时上传新壁纸反把自己裁切随后被孤儿清理删除的数据丢失问题，并同步清理淘汰项 Blob。
  - **`src/host/index.js`**：壁纸 HTTP 路由强制校验斜杠边界、`HEAD` 请求严格返回空响应体、`new URL()` 畸形路径返回 `400`、`BOOT_SCRIPT` 隔离 `dsh.cyrene.v1` 坏 JSON，并支持安全 Unicode/中文/空格壁纸文件名。
  - **`chat-file-chips.js`**：链接场景优先读取 `data-op-chip-orig-path` / `data-file-path` / `href` 而非 `title`、缺失文件提示改用 `createTranslator` 适配 `language: 'auto'`、打开缓存路径失败时自动清除过期缓存。
  - **`pixel-mascots.js`**：`mascot: 'off'` 下打开羁绊图鉴正确同步 `__agPrism` 休整态、实时深浅色主题与 `createTranslator` 语种；跨窗格切焦点同步重置 `wasRunning`/`runStartedAt` 防误触完成庆祝；预警阈值上限由 `85%` 放宽至 `95%`；排除行内 `<code><button>` 文件芯片误判及星光酒馆弹窗点击穿透。
  - **WebGL2 → 2D 降级防黑屏（`mascot-tavern-stage.js`, `vial-core.js`, `conv-aura.js`）**：三处渲染器在已获取 `webgl2` 上下文后若初始化或重建失败，均先创建全新 `<canvas>` 替换已锁定画布再降级 `2d` 上下文。
  - **`conv-reorder.js` / `session-guards.js` / `conv-aura.js`**：补齐侧栏懒挂载与折叠重开自动重绑、上下文预警横幅优先绑定当前活跃会话输入框、以及底部光晕多窗格活跃可见选靶与 `ambientIntensity` 缺省值（`100`）和显式 `0` 一致化处理。
- **P2 中危（9/9）与 P3 低危（4/4）全量修复**：
  - **`overview-card.js` & `header-bar.js`**：重构 O(1) 产物解析与去重激活（`test/navigation33-dom.mjs` 从 >90s 超时大幅提速至 ~35s 通过，全仓 45/45 DOM 集成测试全部绿灯）；修复角落避让退让后顶栏需双点重开的问题；补齐延迟 `ctx.inject` 的 `disposed` 防护。
  - **`turn-rail.js` / `home-plaque.js` / `context-annotations.js` / `reading-nav.js`**：排除后台隐藏 Hero 窗格对活跃对话导航与铭牌的误伤、切会话同步关闭 `/btw` 抽屉、过滤 `data-sidebar-right-open="false"|"0"`，并监听 `resize` 实时刷新铭牌左偏。
  - **`non-git-diff.js` / `side-panel-vtabs.js` / `model-picker.js` / `conflict-guard.js` / `omni-preview.js` / `hot-reload.js`**：补齐异步 Diff 卸载校验、纵向标签分隔条拖拽折叠状态同步与中途中止清 `window` 监听、模型选择器「显示全部」持久化与语种对齐、冲突守卫取消 6KB 截断并在插件关闭时清外部属性、Omni 同容器多代码块独立按钮与流式保护、以及热重载拦截 HTTP 200 HTML 回退页。
  - **`session-telemetry.js` / `home-dashboard.js` / `mascot-codex-theme.js` / `studio-panel.js` / `matrix-ripple.js`**：修复无时间戳会话漏入时间窗、主页仪表盘补齐配额/深浅色重绘签名并跳过隐藏 Hero、修复俄韩语 UTF-8 乱码及 `'deepy'` 阵容回退、导入配置同步校验 `toggleShortcut` 并在 Studio 补齐 `chromeMatch` / `ambientIntensity` / `chatFileChips` 控件与检索、以及字符波纹监听异步壁纸挂载自动隐藏。

## [1.2.11] - 2026-12-29 (子智能体对话框桌宠跟随跃迁、壁纸光学与磨砂玻璃对齐、边缘渐进模糊与多项体验修复)

- **子智能体 / 侧边对话聚焦时桌宠跟随跃迁与分窗光效隔离（`pixel-mascots.js`, `mascot-hop-transition.js`, `mascots.css`, `prism-rim.js`）**：
  - 聚焦、点击或输入右侧栏子智能体对话（`[data-conversation-variant="embedded"]`）、侧边对话（`[data-sidechat]`）或独立浮窗（`[data-dockkit-float]`）的输入框时，像素桌宠会播放「翻身潜入 -> 弹性蹦出」跨窗格跃迁动画，自动跳至子智能体输入框屋顶，并同步响应子智能体自身的打字、发送、斜杠指令、流式生成、变更文件与模型阵营信号，按需为停留中的嵌入式输入框预留屋顶空间（`data-ag-cs-crab-seat="1"`）。
  - 仅点击子智能体消息正文不抢夺桌宠；点回主对话正文/主输入框、切换主会话、收起右侧栏（移除 `data-sidebar-right-open`）或隐藏浮窗时，桌宠自动平滑跃迁或弹回主输入框；收起态的右侧栏不再误截获焦点。
  - `prism-rim.js` 同步补齐分窗光效隔离：子智能体输入框仅在指针位于自身窗格内时响应棱镜光边与屋顶采光，避免与主对话跨分割线串光。
- **壁纸光学、全局磨砂质感与全分页背景统一（`wallpaper-optics.css`, `wallpaper-optics.js`, `wallpaper.js`, `workbench.css`, `conflict-guard.js`, `config-schema.js`, `state.js`, `studio-panel.js`, `model-picker.css`）**：
  - 修复本地壁纸未生效及 `conflict-guard.js` 误判消费 `var(--dsw-...)` 官方样式为冲突主题的问题；默认壁纸模糊调整为 `0px` 并自动迁移旧配置，修复左侧栏发黑与 Windows 顶栏背景割裂，并将 144px 顶部渐变穹顶严格限定于根布局容器。
  - 统一输入框、模型选择器、加号二级菜单、对话表格、右侧栏 DockKit 面板/浮窗（`blur(20px) saturate(118%)`）、开始页指南卡片及底部遥测胶囊的半透磨砂阅读质感；为「轨迹」「上下文」「编队」「统计」等顶部非对话分页补齐统一磨砂背景。
- **对话边界渐进模糊淡入淡出与左侧导航条精修（`surfaces.css`, `wallpaper-optics.css`, `turn-rail.js`, `turn-rail.css`）**：
  - 为活跃主对话 `ChatView` 增加顶部与底部渐进模糊羽化层，消息滑出视口边界时呈现柔和模糊淡出效果，同时保留首尾行清晰可读且不遮挡非对话分页工具栏。
  - 扩大 2–20 轮左侧导航条点间距至 16px 并精确校准悬浮预览定位，下移纵向居中基准、将 `☰` 大纲入口与胶囊对齐同一中心轴，并接入壁纸光谱激活光晕。
- **概览「审查」轨迹分屏修复与无悬停边缘泛光根治（`overview-card.js`, `overview-card.css`, `prism-rim.js`, `overlay-scrollbar.js`）**：
  - 修复点击概览「审查」打开右侧分屏「轨迹」页显示“当前会话暂无可用的轨迹视图”空白的问题：适配 DSH 0.4.0 `StoredEntry` 顶层 `entry.inject` 注入并补充 `slots.entries` 回退。
  - 移除菜单与壁纸输入框的静止常亮边缘泛光，收紧输入框近场响应至 120px 且菜单严格仅在指针移入内部后点亮，同时修复概览卡 `--op-ov-hover` 残留与悬浮滚动条拖拽后高亮残留。

## [1.2.10] - 2026-12-29 (壁纸光学自适应配色方案移植、新会话底部光效与工作区按钮间距修复)

- **壁纸光学自适应配色方案（OKLCH + APCA + Visual DNA）完整移植（`wallpaper-optics.js`, `wallpaper-optics.css`, `wallpaper.js`, `home-plaque.js`, `conv-aura.js`, `prism-rim.js`, `studio-panel.js`, `dock-tools.js`, `config-schema.js`, `state.js`, `i18n.js`）**：
  - 1:1 移植上游 `optics-color.js` / `optics-dna.js` / `optics-vision.js` / `optics-tokens.js` 核心算法：切换本地图片、视频或内置程序化壁纸后自动执行 64×36 视觉 DNA 采样与 LRU 缓存，提取 4 组感知主色板、5 类画作人格、4 类画作风格、8 种色系标签、12 宫格眩光热图与主体焦距点。
  - 引入 OKLCH 脏色手术刀与 APCA-W3（`0.0.98G-4g`）护字底线（暗/浅色模式强制锁定 `|Lc| >= 85`），自动派生 `l0..l4` 五层联动材质、全站强调色、4 阶棱镜光谱与前景/背景分离的破框流光，实时驱动侧栏选中态、输入框玻璃边、概览卡、首页仪表盘、代码块底色与悬浮滚动条，并在「跟随宿主」、宿主优先或外部壁纸引擎激活时自动让位。
  - 首页画廊铭牌接入真实提取的 4 色点与「色系 · 风格」标签，点击色点可实时切换全站主色并持久化；底部 WebGL2 流光与近场指针边框流光自动跟随壁纸破框高光色；新增 4 档导演气质（自动匹配 / 画册编辑 / 专注护字 / 沉浸展示）、材质融合度、缩放适配与 0fps 静态蓝噪胶片微颗粒，并在「壁纸工坊」提供实时 DNA 色板、APCA 护字徽章与设置检索支持。
- **新会话页按钮间距与全会话底部光效恢复（`mascots.css`, `conv-aura.js`, `motion.css`）**：
  - 修复开启桌宠时新会话页工作区/模式栏（`[class*="_heroWorkspaceRow"]`）与下方输入框之间出现 64px 悬空大缝隙的问题，使其紧贴输入框上方同时保留点击层级与队列区留白。
  - 修复新会话页无底部流光、以及重载或切入新会话/设置页后所有会话底部流光永久消失的缺陷：`conv-aura.js` 现支持 Hero 新会话挂载（`pane` 模式），并将画布卸载与监听卸载分离，切回任意会话即时恢复，同时补充失焦点击自愈与 WebGL 上下文自动重建。

## [1.2.9] - 2026-12-29 (对话文件芯片与点击预览、HD-2D 星光酒馆与瑞士伙伴停靠坞、以及 PR #10 生命周期与仪表盘修复)

- **对话内文件徽章芯片、GitHub 引用胶囊与点击直开右侧栏预览（`chat-file-chips.js`, `chat-file-chips.css`, `config-schema.js`, `state.js`, `main.js`）**：
  - 为 DSH 对话 Markdown 内的原生文件提及/链接、明确的行内代码文件名（如 `reading-nav.js`、`scripts/build.mjs`、`client.js`、`unlag-reload.log`）以及 GitHub PR / Issue / 评论 / Release / Commit 链接渲染烟熏玻璃胶囊与彩色语言徽章（`JS`、`TS`、`CSS`、`MD`、`JSON`、`PY`、`RS`、`GO`、`LOG` 等），同时美化普通行内代码气泡并自动剥离原生 `<code><button class="*_fileMention">` 外层双边框；全程纯属性 + CSS `::before` 渲染，零 React 子节点入侵、零剪贴板污染。
  - 新增行内代码文件芯片与 `file://` 链接**点击直开右侧栏文档预览**（支持 `#L` / `:line` 行号定位与键盘 `Enter` / `Space` 激活）：内置四级工作区路径解析（会话 DOM / 已开标签即时匹配 → DSH 0.4.0 Cordis `remote:workspaceFiles` `stat` 与原生 `ripgrep` 递归 `search` → `remote:fileReferences` 索引 → 跨项目 `uiConversation` 折叠工具调用与消息历史目录溯源），并具备 `~/` 主目录展开、拖拽/双击选词防误触、缺失文件轻量微抖提示（不再强开红字报错页）及路径穿越 / `.env` / 密钥等敏感文件防护。
- **HD-2D 星光酒馆 3D 像素舞台与 1:1 上游像素宠物完整对齐（`mascot-tavern-*`, `mascot-hop-transition.js`, `mascot-winter-decor.js`, `pixel-mascots.js`, `studio-panel.js`）**：
  - 完整移植上游 HD-2D 星光酒馆 WebGL 舞台（`mascot-tavern-webgl.js`、`mascot-tavern-stage.js`、`mascot-tavern-atlas.js`）与 1:1 瑞士光学风格伙伴停靠坞 UI（`Studio` 伙伴分页集成停靠摘要卡与交互控制），并为 4 只主力伙伴明确标注 Claude / Gemini / GPT / DeepSeek 阵营标签。
  - 补齐上游 `mascot-hop-transition.js` 屋顶跃迁动画、`mascot-winter-decor.js` 冬至节气布景、全部 13 项 `dual-mascot-rig` 互动通知钩子，并完善与第三方 `dsh-pet` 插件的共存避让。
- **PR #10 与真实 DSH 0.4.0 会话归属修复（fixes #9，感谢 `@TSWMLLL`）**：
  - **会话归属与多行撤销保护（`reading-nav.js`, `prompt-enhancer.js`, `composer-target.js`）**：在 `prismSessionId` / `prismOwnsNode` 补齐真实 DSH 0.4.0 的 `data-conversation-session` 与 `data-composer-session`（含数字会话 ID）识别，强化多会话边界隔离并保留多行提示词撤销内容。
  - **草稿、大纲快捷键与宠物/图鉴生命周期（`session-guards.js`, `turn-outline.js`, `pixel-mascots.js`）**：忽略恢复草稿时的回流触发并保留未提交成功的编辑内容；修复隐藏顶部提示词菜单时快捷键失效；修复重载后像素宠物舞台重挂并正确销毁自有图鉴弹窗。
  - **主页用量仪表盘口径校准（`home-dashboard.js`）**：统一时间范围汇总、每日柱状图分布与按模型归因统计口径。

## [1.2.8] - 2026-12-28 (上游像素宠物完整移植、输入框边缘贴合、模型/液柱不透明与动效、概览轨迹分屏与按需让路)

- **严格 1:1 移植上游像素宠物与羁绊图鉴系统（`dual-mascot-rig.js`, `mascot-bond-*`, `mascot-codex-*`, `pixel-mascots.js`, `mascots.css`）**：
  - 完整移植上游 4 只主力像素宠物（Clawd 蟹、紫猫、冰龙、DeepSeek 鲸鱼）、3 只迷你蟹（牛仔 / 墨镜 / 巫师）、11 种昼夜自适应栖息地摆件，以及拖拽投掷、弹跳叠罗汉、戳一戳、投喂、双人合奏、斜杠指令剧场、打字互动与实时棱镜边缘采光。
  - 同步接入 Lv.1–Lv.5 羁绊等级经验系统与 18 项互动图鉴弹窗（Swiss Optical 风格），并在 Prism Studio「伙伴」分页中提供 6 套快捷阵容、自定义小队配置与 6 个互动演示按钮；检测到 `dsh-pet` 时自动避让。
- **输入框棱镜光边精准贴合（`prism-rim.js`）**：
  - 适配 DSH 0.4.0 的 `corner-shape: superellipse(1.5)` 与 `border: 0` 外阴影结构，新增 `parseCornerShapeK()` 24 段超椭圆角路径与每帧实时 `getBoundingClientRect()` / `ResizeObserver` 追踪，严格贴合输入框外轮廓，并向屋顶像素宠物广播实时方向光。
- **模型选择器体验与智能体团队协作直切开关（`model-picker.js`, `model-picker.css`）**：
  - 提升增强模型面板在深色（97%）、浅色（98%）与 Cyrene 主题下的不透明度与可读性，并保留 120fps 滑块拖拽的 `backdrop-filter: none` 性能策略。
  - 修复原生插件详情页误判与二级菜单泄漏问题，将「智能体团队协作」改造为面板底部原生一行：左侧名称 + 圆形 `ⓘ` 悬停/聚焦说明气泡 + 右侧直切开关（通过静默切换与 `Escape` 自动回退，流式生成禁用态也能瞬时退出不露原生二级页）。
- **上下文液柱浮层不透明度升级与抽屉展开/收起动效（`session-telemetry.js`, `telemetry.css`, `tokens.css`）**：
  - 提高 `#dsh-prism-pulse-popover` 在深色 / 浅色 / Cyrene 主题下的实体遮底（97%–98%）与微磨砂层次，避免底部文字透字干扰。
  - 点击右上角液柱模式切换按钮改为原地抽屉式 260ms 展开/收起动画：左侧液柱栏与浮层宽度/定位同步滑动、右侧主面板不重建不闪烁，支持快速连点中断反向过渡、展开/收起液面惯性晃动与按钮图标微弹动画。
- **概览卡片与底部光效多项关键修复（`overview-card.js`, `overview-card.css`, `conv-aura.js`, `motion.css`）**：
  - **概览「审查」在右侧新分屏直接打开原生「轨迹」页面**：注册原生右侧分屏标签 `prism-trajectory`（复用 DSH 官方 `TrajectoryView` 与安全 `safeRenderSlot`、`--dsh-composer-height: 0px` 全高适配），彻底避免传裸 `changes-review` 触发 DSH 槽位异常注销导致「已编辑 N 个文件」侧栏预览空白的问题。
  - **概览按需碰撞让路 & 禁止自动乱弹**：宽屏不遮挡对话文字时不左移（`--op-ov-push-pad: 0px`），仅在即将遮挡时计算最小让路宽度；并在 `auto` 模式下修复打开/关闭侧栏改动标签时概览卡莫名自行弹出的问题。
  - **底部环境光效零频闪零截断**：`conv-aura.js` 在 `ResizeObserver` 改变画布尺寸时同步补绘一帧消除侧栏开关频闪；概览让路时 `.op-conv-aura-host` 通过 `right: calc(-1 * var(--op-ov-push-pad, 0px))` 同步反向延展，彻底消除右侧硬裁切边。

## [1.2.7] - 2026-12-28 (Conversation Bottom Ambient Aura WebGL2 & DSH 0.4.0 Layering Fix)

- **Conversation Bottom Ambient Aura (`conv-aura.js`, `motion.css`)**:
  - Fixed DSH 0.4.0 layering bug where `.op-conv-aura-host` previously overlaid chat messages (with additive `lighter` blowout) or got completely occluded by `[data-composer-seat]`'s opaque `linear-gradient(180deg, transparent 0px, var(--dsw-alias-bg-base) 36px)` scroll mask.
  - Now mounts directly inside active `[data-composer-seat]` (preserving its native `position: sticky; bottom: 0` and scroll occlusion) with `isolation: isolate`, aura at `z-index: 0`, composer card & telemetry dock at `z-index: 1`, and double top-edge feathering so the horizon glow cradles the composer cleanly without ever washing out chat text or producing a hard cutoff seam.
  - Upgraded renderer to upstream `RMvdesi/obsidian-prism` `ripple-core.js` WebGL2 `HORIZON_FRAGMENT_SHADER` (`fbm3` living horizon waves, perceptual linear-light color loops, perspective halftone dot shimmer, interleaved gradient noise dithering, and all 7 semantic phases) with graceful `source-over` 2D Canvas fallback.

## [1.2.6] - 2026-12-28 (Upstream runtime & visual parity + #8 composerDrafts fix)

- **Animated Top-Right Theme Toggle & Hot-Reload Hardening (`header-bar.js`, `overview-card.css`, `build.mjs`, `main.js`)**:
  - Ported upstream `src/runtime/theme-toggle.js` 360ms circular `document.startViewTransition` wave ripple (`::view-transition-new(root)`) + dual-path Sun/Moon spring morph & hover tilt, right-click `system` reset.
  - Fixed Chromium's `startViewTransition` `rAF` deadlock by keeping DSH `ThemeRuntime.setTheme()` synchronous inside the transition callback, and added deterministic `BUILD_HASH` ownership checks for seamless `dsh-unlag` hot-reloads.
- **Left Turn Minimap Capsule Rail & Top-Left `☰` Floating Prompt Outline (`turn-rail.js`, `turn-rail.css`)**:
  - Ported upstream `host-workbench-enhancer.js` & `style.css` onto DSH 0.4.0's native `TurnNavigator`: transforms horizontal dashes into `3.5×6.5px` vertical glowing rounded capsules (`4.5×10.5px` active pill) + top-left `☰` frosted Prompt Outline popover with one-click Fold Historical Steps, IME-safe filtering, and Sonar jump pulse.
- **Upstream Overview Card Polish (`overview-card.js`, `overview-card.css`)**:
  - Added Globe browser icon, smart doc vs code artifact icons (`pickArtifactIconKey`), top-right `⋮` Customize Menu (`localStorage`-persisted section visibility), default collapsed Subagents/Tasks (auto-expand on running), upstream `155ms / 125ms` accordion unfold/fold choreography, tapered optical hairline dividers, specular hover top rim, and dual-stop cyan-violet running canopy.
- **Upstream Runtime Parity Ports**:
  - **Conversation Ambient Aura (`conv-aura.js`, `motion.css`)**: Exact 7-phase volumetric bottom horizon glow (`idle`, `start`, `running`, `awaiting-decision` amber, `error-halted` crimson, `long-task-complete` emerald, `complete`) with auto-sleep on blur/hidden/battery-saver/off.
  - **Markdown Single-Tilde Strikethrough Guard (`markdown-st-guard.js`, `workbench.css`)**: Pure DOM 5-rule guard restoring accidental `<del>` spans (`~100ms ~ 200ms`, `20~50`, `~/a ~ ~/b`).
  - **Sidebar FLIP Column Glide (`sidebar-motion.js`, `motion.css`)**: Web Animations API FLIP translation when toggling DSH's left sidebar to eliminate per-frame text reflow.
  - **Prototype-Level Strict Input Focus Guard (`strict-input-focus.js`, `ux-enhancements.js`)**: Upgraded `strictInputFocus` to full upstream `HTMLElement/HTMLTextAreaElement/HTMLInputElement.prototype.focus` interception with IME/slash-menu/blur-resume awareness and lossless descriptor restoration.
  - **Ch23 Prompt Enhancer Folded-Ear (`prompt-enhancer.js`, `prompt-enhancer.css`)**: Dual-dock `✦` folded-ear / top-pill trigger with right-click 4-style presets (`concise`, `architecture`, `debug`, `elaborate`), recent-context file extraction, `Alt+Shift+E`, 3-tier editor writeback, and 1-click `↩ Undo` pill.
- **Bug Fixes (fixes #8, reported by `@brokewaves`)**:
  - Fixed DSH 0.4.0-rc.1 sent prompts resurrecting into the composer after session switch or restart in `session-guards.js`: uses native `dsh.conversation.<sid>` (`readNativeDshDraftState`) as source of truth in `tryRestoreDraft`, `flushDraft`, multi-stage `confirmSubmit` (`[150, 400, 800, 1500, 3000]` ms), and `pruneClearedNativeDrafts` in `syncAll`.

## [1.2.5] - 2026-12-28 (Upstream feature ports, 6 deepened modules, and all 8 #7 fixes)

- **New Upstream Ports (`RMvdesi/obsidian-prism`)**:
  - **Duotone Permission Icons (Ch22) & Animated Micro-Icons** (`src/client/features/visual-accents.js`, `src/client/styles/visual-accents.css`): SF-style duotone gradient icons for permission modes plus spring hover micro-animations on native copy/settings/search/sidebar/new-chat/send icons.
  - **Sidebar Conversation Drag-to-Reorder (Ch31)** (`src/client/features/conv-reorder.js`, `src/client/styles/conv-reorder.css`): Pure CSS `order` drag-to-reorder & `Alt+Shift+ArrowUp/Down` keyboard reorder with `localStorage` persistence and zero React DOM moves.
  - **Built-in Procedural Optical Worlds & Home Gallery Plaque** (`src/client/features/wallpaper-procedural.js`, `src/client/features/home-plaque.js`): Asset-free Golden Trio live Canvas worlds (`Obsidian Caustics`, `Daylight Blinds`, `Liquid Mica`) with 5-zone Mica sampling & 0fps idle sleep, plus bottom-left Hero Gallery Plaque (4 swatches, hold-to-peek, hide toggle).
- **6 Deepened Modules**:
  - **Inline Diff** (`non-git-diff.js`): Lexical syntax highlighting, LCS word-level intraline highlights, and collapsible unchanged context gaps.
  - **CodexFlow** (`codex-flow.js`): Consecutive completed-step collapsible aggregation pills, consecutive failure guard banner, and inline turn media gallery + frosted lightbox.
  - **Side-Panel Vertical Tabs** (`side-panel-vtabs.js`): Compact `44px` icon-rail toggle and draggable Sash splitter with `localStorage` persistence.
  - **Omni Preview Workbench** (`omni-preview.js`): In-page modal workbench for rendered JSON trees, searchable CSV/TSV tables, sandboxed SVG/image zoom & pan, and Markdown reading.
  - **Pixel Mascot Bond** (`pixel-mascots.js`): Session-reactive actions, pixel emotes, and auto-fading micro-bubbles (`thinking`, `tool`, `error`, `celebrate`, `bond` duets).
  - **`/btw` Side-Question Drawer & Native Turn Footer `...` Menu** (`context-annotations.js`): Integrated native-sized `...` menu button into DSH's `[data-turn-tail]` footer bar plus `/btw` side-question drawer with recent history.
- **Visual & Bug Fixes (fixes #7, reported by `@G0dAlex`)**:
  - Upgraded Composer Prism Rim (`prism-rim.js`) to exact $x^4+y^4=r^4$ squircle superellipse path at HiDPI (`dpr <= 2`) and refined Light-mode Smooth Caret offset (`smooth-caret.js`).
  - Fixed all 8 issues from #7: draft restore polling (`composerDrafts`), non-reentrant vial `onWake` & idle `settled` sleep, full `?prism=off` short-circuit in `main.js`, non-Git Diff row deduplication & native preview cleanup, post-confirmation effort memory persistence, unified `readSnapshotSelection` (`current`/`selection`/`selected`), primary-only overlay scrollbar binding (`data-op-overlay-scroll-bound`), native settings palette clearing `borealisStudio`, and Dock search coverage for all 6 workbench toggles.

## [1.2.4] - 2026-12-28 (Faithful 1:1 port of upstream Obsidian Prism Home Studio Panel)

- **1:1 Upstream Home Studio Panel Port (`src/client/features/home-dashboard.js`, `src/client/styles/home-dashboard.css`, `src/shared/i18n.js`)**:
  - Rebuilt the Home Studio Panel directly from upstream `RMvdesi/obsidian-prism` (`home-studio-panel.js`, `src/runtime/home-studio-models-chart.js`, `src/runtime/home-studio-expand.js`, `usage-core.js`, and `style.css`), replacing the earlier approximate card and popup modal.
  - **Exact Upstream Hero Geometry & Surface**: Left-aligned `21px / 28px` greeting (`22px` mark) and `520px` obsidian panel (`border-radius: 13px`, `#0D0E12F0` surface, radial top sheen, recessed pill capsule tracks `#090A0D` + raised `#22232A` active pills) aligned pixel-for-pixel with the left edge of DSH's composer column.
  - **In-Place Two-Column Expand (`⤢`)**: Clicking `⤢` smoothly expands the panel in-place from `520px` to full composer column width (`~712–768px`, `240ms` GPU `clip-path` + `transform` FLIP animation) into a `1.58fr / 1fr` two-column overview with live Model/Project/Quota cards and quick JSON/CSV export.
  - **Overview 3×2 KPIs + 26-Week 5-Level Square Heatmap**: True `aspect-ratio: 1` square cells across 26 Sunday-aligned weeks, 5 luminous icy-blue intensity levels (`data-level="0..5"`), smooth floating pill hover tooltip (`.op-hd-heat-hint`), and upstream's full 64-book literary equivalent scale.
  - **Models Tab 30-Day Stacked Bar Chart + Cubic Spline + Click-to-Focus**: Ported `home-studio-models-chart.js` with `axisMax` Y-axis ticks, `homeChartTicks` X-axis date labels, camp-grouped Dark/Light color palette (Gemini / Claude / GPT / DeepSeek / fallback), Catmull-Rom cubic Bezier area & trend spline, clickable dots, glowing peak dot, click-to-focus highlight with dynamic spline redraw & `Esc` reset, and compact `入 · 出 · 缓存%` model rows.

## [1.2.3] - 2026-12-28 (Fix Home Dashboard unclickable 60fps self-rebuild loop)

- **Home Dashboard Interactivity & Zero-Churn Rendering Fix (`src/client/features/home-dashboard.js`, `src/client/styles/home-dashboard.css`)**:
  - Scoped `MutationObserver` to `#root` (instead of `document.body`) and ignored mutations inside `#dsh-prism-home-dashboard` / `#dsh-prism-home-modal`, stopping the 60fps self-rebuild loop that destroyed buttons and `<select>` dropdowns between `mousedown` and `click`.
  - Added signature-gated rendering (`lastCardSig` / `lastModalSig`) so unchanged layout/scroll updates never tear down interactive card or modal DOM nodes, and added regression assertions in `test/audit-regressions.test.mjs`.

## [1.2.2] - 2026-12-28 (Fix Hero composer bottom-pin selector across DSH SlotChain display:contents wrapper)

- **Hero Composer Bottom-Pin & Dashboard Reveal Fix (`src/client/styles/home-dashboard.css`, `test/audit-regressions.test.mjs`)**:
  - Replaced `[data-composer-seat] > [class*="_composerHero"]` with descendant `[data-composer-seat] [class*="_composerHero"]` so DSH `0.4.0`'s intermediate `<div data-chain-overlay-fallback="conversation.composer" style="display: contents">` wrapper never blocks matching, allowing `[class*="_heroWorkspaceRow"]` + `[data-composer-card]` to pin to the bottom-center and `#dsh-prism-home-dashboard` to appear centered between the top headline and bottom composer.

## [1.2.1] - 2026-12-28 (Fix Home Dashboard activation on real DSH 0.4.0 HeroShell DOM)

- **Real DSH 0.4.0 HeroShell DOM Alignment (`src/client/features/home-dashboard.js`, `src/client/styles/home-dashboard.css`)**:
  - Updated Antigravity Hero layout CSS to target DSH `0.4.0`'s actual `[data-phase="hero"] [data-conversation-scroll] > [data-composer-seat] > [class*="_composerHero"]` hierarchy (`margin-top: auto` on `[class*="_heroWorkspaceRow"]` so the headline stays top-center and workspace + composer pin cleanly to bottom-center).
  - Fixed `findVisibleHero()` to anchor the lower bound to `[class*="_heroWorkspaceRow"]` / `[data-composer-card]` instead of `HeroShell`'s empty `0px` `[class*="_body"]` placeholder (which previously yielded a 12px gap and hid `#dsh-prism-home-dashboard`), and scheduled a follow-up frame when `data-dsh-prism-hero-active` first activates.

## [1.2.0] - 2026-12-28 (Antigravity 1:1 Home Usage Dashboard on Blank Hero Screen)

- **Antigravity 1:1 Home Usage Dashboard (`src/client/features/home-dashboard.js`, `src/client/styles/home-dashboard.css`)**:
  - Mounted `#dsh-prism-home-dashboard` cleanly on `document.body` (never mutating React's `HeroShell` children) and paired it with scoped CSS on `html[data-dsh-prism="on"][data-dsh-prism-home-dash="antigravity"][data-dsh-prism-hero-active="1"]` so DSH `0.4.0`'s `.headline` stays at top-center while `.body` (workspace chip + composer) pins cleanly to bottom-center.
  - Powered 100% by local DSH snapshots (`sessions.list` + `workspaces.list`) via pure `aggregateHomeDashboard`: **Overview** (3×2 KPI grid, main vs subagent share, local cache hit rate, top model, 24-week 7-row contribution heatmap, and literary book equivalent), **Models** ranked bar breakdown, and **Projects** ranked bar breakdown (click to filter).
  - Added single-line frosted **Collapse/Expand** summary pill (`dsh.obsidianPrism.homeDashCollapsed.v1`), **Total | Billed** token toggle, **All | 30d | 7d** range pills, project selector, and an expanded **`⤢` Modal** (`#dsh-prism-home-modal`) with a 36-week heatmap, side-by-side Top Models & Top Projects, and JSON/CSV export.
  - Added `homeDashboardMode` (`antigravity` / `above` / `off`) in `CONFIG_SCHEMA` and Prism Dock → Workbench, with full Obsidian Dark, Warm, Daylight Crystal, Warm Alabaster, Borealis 4×2, Light mode, Cyrene coexistence, glass-yield, and zero-observer teardown in `off` mode.

## [1.1.3] - 2026-12-28 (Fix #6 Wallpaper orphan cleanup data loss + PR #5 Obsidian Dark sidebar contrast)

- **Atomic Wallpaper Orphan Cleanup & Decoupled Index Hydration (`src/client/features/wallpaper.js`, `src/client/studio-panel.js`, fixes #6)**:
  - Separated lightweight metadata-only `ensureLibraryIndex()` from active media mounting (`hydrateFromStorage()`), ensuring library operations (`setFile`, `select`, `remove`, `move`, `pin`, `clearMedia`) and Prism Dock's Wallpaper tab never act on an unhydrated empty `[]` array after restarting with wallpapers disabled.
  - Upgraded `cleanupLibraryOrphans()` to execute inside a **single atomic `readwrite` IndexedDB transaction** (`idbCleanupOrphans` + `planOrphanWallpaperCleanup`) that reads the latest `library_v2` index and `getAllKeys()` together, failing closed (`0` deletions) whenever `library_v2` is absent or malformed so in-library `item:*` blobs are never wiped.
- **Obsidian Dark Sidebar Contrast & Windows 1px Inset Divider (`src/client/styles/tokens.css`, `src/client/styles/surfaces.css`, #5 by `@G0dAlex`)**:
  - Updated Obsidian Dark `--op-sidebar` to `var(--op-surface-1)` (`#141418`) against `#0B0B0E` canvas, added a non-layout-shifting `inset -1px 0 0 var(--op-line-2)` right divider for pinned Windows sidebars (`[data-windows-titlebar]`), and added a distinct `rgba(255, 255, 255, 0.09)` fill for `[data-row-key][aria-selected="true"]`.

## [1.1.2] - 2026-12-27 (Antigravity 260px Overview push-aside layout, far-right hover overlay scrollbar & Browser tab fix)

- **Antigravity Push-Aside Conversation Layout & 260px Overview Card (`overview-card.js`, `overview-card.css`, `studio-panel.js`, `config-schema.js`)**:
  - Widened `#dsh-prism-overview-card` to `260px` (`right: 16px`) matching Antigravity's proportions.
  - Added `overviewLayoutPush` (default `true`, toggleable in Prism Dock → Workbench): losslessly hides DSH `0.4.0`'s `[class*="widthHandle"]` drag strips via CSS, normalizes centered conversation width, and smoothly shifts & re-centers `[data-conversation-scroll]` to the left (`padding-inline-end: 292px` with short-lived `180ms` open/close animation) whenever Overview opens on wide windows (`>= 1060px`), automatically yielding on narrow viewports or when DSH's native `[data-session-panel]` / right sidebar is active.
- **Antigravity Far-Right Hover Overlay Scrollbar (`src/client/features/overlay-scrollbar.js`, `overview-card.css`)**:
  - Added `overlayScrollbar` (default `true`, toggleable in Prism Dock → Workbench): mounts a zero-polling, lossless right-edge overlay scrollbar synced to `[data-conversation-scroll]` — quiet `3.5px` pill at rest, expanding smoothly to a `6px` frosted pill with subtle translucent rail on hover/drag, supporting direct drag-to-scroll and track click-to-jump while staying on the far-right window edge even when Overview opens.
- **Overview Card `Browser` Tab Fix in Fresh/New Windows (`overview-card.js`)**:
  - Reordered `invokeSidebarTabOpen` to prefer official DSH `sidebarRight.openTabFromTarget(kind, commandTarget(null))` (replacing the initial `guide` tab and focusing/expanding cleanly), followed by `sidebarRight.openTab` + `toggleExpanded` and `sidebarRight.openTabIn(activeSessionId, kind)`, preventing third-party `betterSidebar` from hijacking DSH `0.4.0`'s native `browser` tab.

## [1.1.1] - 2026-12-27 (Fix Matrix Ripple visibility #1, Overview Card hidden-subtree occlusion #2, and DSH 0.3/0.4 Wallpaper shell transparency #3)

- **Matrix Character Ripple Visibility Fix (`src/shared/config-schema.js`, `src/client/features/matrix-ripple.js`, fixes #1)**:
  - Defined `ambientIntensity` (`0–100`, default `100`) in `CONFIG_SCHEMA` and added `resolveRippleAmbientScale(cfg)` so missing/default configs resolve to `100%` instead of `0` while preserving explicit `ambientIntensity === 0` disable semantics.
- **DSH 0.3.x / 0.4.x Wallpaper Shell Transparency & Zero-Value Slider Fix (`src/client/features/wallpaper.js`, `src/client/styles/workbench.css`, fixes #3)**:
  - Fixed `0 || default` falsy fallback bug in `wallpaper.js` via `computeWallpaperCssVars(cfg)` so setting `wallpaperScrim: 0` or `wallpaperConvOverlay: 0` genuinely yields `0%` instead of snapping back to `35%`/`40%`, and published `--op-wp-conv-overlay-pct`.
  - Overrode opaque `--dsw-alias-bg-base` with `!important` (Dark & Light safe) and cleared DSH `0.3.x`/`0.4.x` outer AppFrame (`_frame` and Windows `_centerCol` double-stack) backgrounds when Prism's built-in wallpaper is active (still yielding cleanly when external Wallpaper Engine owns the background).
- **Overview Card Hidden/Inert Subtree Occlusion Hardening (`src/client/features/overview-card.js`, fixes #2)**:
  - Hardened `ovIsElementVisible(el)` to immediately ignore elements inside `[hidden]`, `[inert]`, or `[aria-hidden="true"]` ancestors (such as collapsed DSH right-sidebar panels kept mounted in DOM), alongside existing `[data-sidebar-right-open]` and offscreen checks.

## [1.1.0] - 2026-12-27 (Upstream v1.1.3 alignment: Borealis 4×2 Ceramic Studios, effortMemoryMap, DSH 0.4.0 Matrix & Flagship README)

- **Borealis 4×2 Local Ceramic Studios (`tokens.css`, `theme-gallery.js`, `studio-panel.js`, `config-schema.js`, `state.js`, `i18n.js`)**:
  - Ported upstream `RMvdesi/obsidian-prism` / `prism-borealis-console`'s four seasonal ceramic studios — **Terracotta (陶土暖红)**, **Porcelain (素白青瓷)**, **Lilac Mint (丁香薄荷)**, and **Deep Night (深海静夜)** — each crafted in both dark and daylight polarities (`4×2`) as 100% local zero-network presets inside Prism Dock's Multi-Theme Gallery, with automatic yield to host/Cyrene palettes.
- **Cross-Restart Per-Model Reasoning Effort Memory (`src/client/features/model-picker.js`, upstream `#523`)**:
  - Added bounded `effortMemoryMap` (`dsh.obsidianPrism.effortMemory.v1`, max 64 entries) via `loadEffortMemory` / `saveEffortMemory` / `resolveRememberedEffort` so each `provider::model` pair remembers your preferred reasoning effort tier across model switches and DSH restarts.
- **Upstream-Grade Flagship Documentation & Host Matrix (`README.md`, `README.en.md`, `docs/host-compat/matrix.md`, `docs/ROADMAP.md`)**:
  - Rebuilt bilingual READMEs following upstream `RMvdesi/obsidian-prism`'s product-first architecture (centered vector logo, badges, Classic × Borealis palette tables, collapsible technical & layout specs, Quick Start, FAQ, full GPL-3.0 + `NOTICE` + BibTeX + upstream credits, and 5-dimension Disclaimer & Safety Boundaries), and published the verified DSH `0.2.x` / `0.3.x` / `0.4.0-rc.1` Host Compatibility Matrix.

## [1.0.21] - 2026-12-27 (Show all top-right buttons directly — remove `⋮` overflow toggle)

- **Always-Visible Top-Right Bar (`header-bar.js`, `overview-card.css`)**: Removed the `⋮` overflow toggle and all button hiding so every DSH and third-party utility button stays visible at all times, cleanly ordered on the left (`order: 1`) followed by Prism's unified `[≡] · ☾/☀ · △` icons and DSH's native `[◨]` sidebar button.

## [1.0.20] - 2026-12-27 (Antigravity top-right bar ordering, hairline separator & crisp 14px icons)

- **Clean Non-Interleaved Overflow Ordering (`overview-card.css`, `header-bar.js`, `overview-card.js`)**:
  - Flattened `[data-slot="conversation.session.header.utilities"]` with `display: contents` and explicit flex `order` (`[data-op-ag-extra="1"]` = `1`, `⋮` = `10`, `[≡]` = `20`, `☾/☀` = `30`, `△` = `40`) so expanding `⋮` reveals all tucked DSH/plugin buttons strictly to the **left** of `⋮` separated by a quiet 1px vertical hairline — never interleaving between Prism icons and removing the bulky outer wrapper pill and active border box.
  - Refined the `[≡]`, `☾/☀`, and `△` icons to delicate, symmetrical `14px` `1.3px`-stroke geometry matching Antigravity's chrome.

## [1.0.19] - 2026-12-27 (Antigravity 1:1 Top-Right Header Bar: `⋮ · [≡] · ☾ · △ · [◨]`)

- **Antigravity Compact Top-Right Bar (`src/client/features/header-bar.js`, `overview-card.js`, `overview-card.css`)**:
  - Replaced DSH's sprawled top-right utility cluster with Antigravity + Obsidian Prism's minimal 5-icon bar: **`⋮`** (overflow tray for all tucked DSH/third-party plugin buttons, 100% lossless & clickable when expanded) · **`[≡]`** (Antigravity-style Overview Card toggle with crisp rounded-square active frame) · **`☾/☀`** (native DSH `theme.setTheme('light'|'dark')` quick switcher) · **`△`** (Prism Dock Control Center) · **`[◨]`** (DSH native Right Sidebar toggle).
  - Unified all top-right icon buttons to `28×28`, `7px` rounded-square geometry with tight `2px` spacing, Cyrene/light-mode active states, on-demand DOM observer, and a toggle in `Ctrl+Alt+O → Workbench` (`antigravityHeader`, default on) for lossless restoration.

## [1.0.18] - 2026-12-27 (Antigravity 1:1 Overview Card: clean actions, Browser tab, hide empty sections & drop Outline clutter)

- **Antigravity 1:1 Overview Card Layout (`overview-card.js`, `overview-card.css`, `i18n.js`, `config-schema.js`)**:
  - Removed the redundant 「会话大纲」 row from the Overview Card and defaulted `turnOutline` to `false` (keyboard navigation remains opt-in in Prism Dock).
  - Matched Antigravity's exact quick-action list & concise Chinese labels: **概览** header + **审查 / 文件 / 终端 / 浏览器 / 插件 >**, wiring **浏览器** directly to DSH `0.4.0`'s built-in `browser` right-sidebar tab.
  - Auto-hidden empty (`0`) sections (`子智能体` / `后台任务` / `产物`) and their dividers, auto-expanded populated sections immediately, replaced pill-boxed counters with clean muted numbers, and upgraded task/artifact items to crisp outline icons (`terminal`, `taskFailed`, `</>`).

## [1.0.17] - 2026-12-27 (DSH 0.4.0-rc.1 audited compatibility & parity)

- **Compact Overlay Radius Parity (`overview-card.css`, `context-annotations.css`)**: Switched compact overlays from `--dsw-radius-panel` (which DSH `0.4.0-rc.1` defines as `28px` for large modals) to `var(--op-radius-md, var(--dsw-radius-md, 12px))` so floating cards stay crisp in host and third-party-theme modes.
- **DSH `0.4.0-rc.1` Chat Flow & Session Panel Parity (`turn-outline.js`, `overview-card.js`, `surfaces.css`)**: Added DSH `0.4.0`'s `[data-chat-flow-kind="user"]` selector alongside `[data-message-bubble]` for Turn Outline & Overview detection, and switched `[data-session-panel]` hairline styling to `box-shadow: inset 0 0 0 1px ...` so DSH `0.4.0`'s `border-right: 2px solid transparent` scrollbar gutter is never clobbered.
- **DSH `0.4.0-rc.1` Native Font Token Sync (`tokens.css`)**: Synced `--dsw-font-family` and `--ds-font-family-code` whenever an explicit Prism font preset is chosen, while continuing to leave DSH `0.4.0`'s built-in font settings untouched under default `inherit`.

## [1.0.16] - 2026-12-27 (DSH 0.3.0 Session Panel coexistence & unified surface styling)

- **Overview Card Accessible Alongside DSH 0.3.0 `[data-session-panel]` (`src/client/features/overview-card.js`)**:
  - Kept the native top-right header toggle button (`[data-op-ov-header-toggle="1"]`) visible even while DSH 0.3.0's native Session Panel (`环境` / `dsh-context` card) is open, instead of hiding both the card and its toggle button.
  - Clicking the topbar toggle (or running `overviewCardMode: 'always'`) now stacks `#dsh-prism-overview-card` cleanly directly beneath `[data-session-panel]` (`below-native-panel`) with zero overlap, and automatically glides back to top-right when the native panel closes.
  - Expanded plain-chat turn detection to include DSH `0.3.0` `[data-role="user"]` and `[data-chat-turn]` attributes so the overview toggle stays available on normal conversations too.
- **Unified Frosted Chrome on `[data-session-panel]` (`src/client/styles/surfaces.css`)**: Replaced the legacy blue `--op-aura-a` radial spotlight on DSH 0.3.0's native Session Panel with the same calm frosted Layer-1 surface, hairline border, light porcelain mode, and universal Cyrene (`[data-cyrene="on"]`) harmony as `#dsh-prism-overview-card`.

## [1.0.15] - 2026-12-27 (DSH-native Overview Card redesign & universal Cyrene harmony)

- **DSH-Native Overview Card Chrome (`src/client/styles/overview-card.css`, `src/client/styles/context-annotations.css`)**: Redesigned `#dsh-prism-overview-card` to blend seamlessly into DeepSeek Harness's calm dark/light aesthetic:
  - Replaced the bright opaque cool-grey/blue box and heavy top bevel with translucent frosted DSH layer-1 chrome (`color-mix` over `--dsw-alias-bg-layer-1` / `--op-surface-1`, `backdrop-filter: blur(16px) saturate(130%)` with automatic blur yield under `glass="0"` and external glass engines `ext-glass="1"`), native `--dsw-radius-panel` corners, quiet `1px` `--dsw-alias-border-l1` hairline borders & dividers, and restrained elevation shadows.
  - Aligned typography, header hierarchy, section count pills, icon opacity, and neutral `--dsw-alias-interactive-bg-hover` row hovers with DSH's native sidebar rhythm while keeping Obsidian Prism's subtle top crown depth and pointer-proximity edge rim.
  - Replaced hardcoded bright cyan (`#5CC6FC`) live/header dots and running bars with semantic `--op-accent` / `--dsw-alias-brand-primary` tokens.
- **Universal Cyrene Harmony (`overview-card.css`, `context-annotations.css`)**: Extended `html[data-dsh-prism="on"][data-cyrene="on"]` rules so the Overview Card and `.op-ov-all` link automatically harmonize with Cyrene's translucent plum/porcelain surfaces, hairline borders, and rose-lavender accents even when Prism runs in `obsidian` or `warm` palette alongside Cyrene.

## [1.0.14] - 2026-12-27 (Model-picker observer parity, IME/passive listeners & zero-leak stress gate)

- **Model Picker DSH `0.3.0` Observer Parity (`src/client/features/model-picker.js`)**: Detect `[data-model-menu]` portal mounts inside `isRelevantMenuNode`, and disconnect the `document.body` `MutationObserver` whenever Prism or the unified model picker is disabled.
- **IME, Passive Events & WebGL2 GPU Cleanup (`session-telemetry.js`, `ux-enhancements.js`, `pixel-mascots.js`, `vial-core.js`)**: Guard Escape dismissal in telemetry popover and middle-click autoscroll against IME composition (`isComposing` / `keyCode === 229`), mark read-only hot `pointermove` / `wheel` listeners `{ passive: true }`, use `var(--op-accent)` for the middle-scroll reticle center dot, skip `pixel-mascots` input timestamp work when disabled, and zero out `glCanvas` dimensions on `vial-core` dispose so Chromium immediately reclaims WebGL2 backing stores.
- **Zero-Leak Repeated Mount/Dispose Stress Gate (`test/audit-regressions.test.mjs`)**: Added an automated isolated-VM stress test verifying repeated `client.js` mount → live palette/toggle churn → dispose cycles leave zero intervals, zero `MutationObserver`s, zero `data-dsh-prism*` root attributes, zero `#dsh-prism-*`/`#op-*` DOM nodes, and zero global owner properties.

## [1.0.13] - 2026-12-27 (Host boot/stream safety, inline code-fold stability, Mica theme sync & prism-rim guards)

- **Host Entry Hardening (`src/host/index.js`)**: Fixed `BOOT_SCRIPT` ternary dark-mode detection so Light DSH on Dark OS never flashes dark; yield at boot when `dsh-plugin-wallpaper-engine` (`data-we-wallpaper` / `data-we-glass-page`) is active; wrapped wallpaper media streaming in `pipeMediaStream` with `'error'` handling and `res.on('close')` stream cleanup.
- **Code-Fold Inline Banner Stability (`src/client/features/workbench-enhancer.js`)**: Fixed `foldMountIsLive` for buttons mounted inside DSH `[data-code-block-banner]` so buttons are no longer torn down and rebuilt on nearby DOM mutations.
- **Wallpaper Mica & Shortcut Hygiene (`src/client/features/wallpaper.js`)**: Added an on-demand `body[data-ds-dark-theme]` observer while Mica is active so switching DSH Light/Dark mode immediately re-samples 5-Zone Mica; guarded `Alt+Shift+W` against IME composition/repeat and stopped swallowing the shortcut when wallpapers or Prism are inactive.
- **Prism Rim Parity (`src/client/features/prism-rim.js`)**: Added low-battery saver pause/clear (`dsh-prism-battery-saver-change`), disabled fast-return in `onPointerMove`, `host-first` Cyrene rim palette support, and computed `borderTopLeftRadius` tracking on `[data-composer-card]`.

## [1.0.12] - 2026-12-27 (DSH 0.3.0 [data-model-menu], 5-Zone Mica body tint & host-first yield parity)

- **DSH 0.3.0 `[data-model-menu]` Parity (`model-picker.css`)**: Extended light-mode, Cyrene coexistence (both `palette="host"` and `host-first` yield), and sibling-row alignment selectors to include `[data-model-menu][data-op-mp-enhanced="1"]`.
- **5-Zone Mica Live Tinting Fix (`surfaces.css`)**: Targeted `body` (plus `:not([data-dsh-prism-ext-theme-yield="1"])`) for `--dsw-specific-sidebar-fill` and `--dsw-specific-input-major` so wallpaper Mica colors override `tokens.css` `body` variables instead of being shadowed on `html`.
- **Host-First Yield & Light-Mode Telemetry (`overview-card.css`, `surfaces.css`, `telemetry.css`, `studio-panel.js`)**: Guarded all remaining non-host rules with `:not([data-dsh-prism-ext-theme-yield="1"])` and mirrored Cyrene overrides for `host-first` yield; added light-mode porcelain styles for All-Sessions range pills, filter dropdowns, and session rows; added an on-demand `body[data-ds-dark-theme]` observer inside Prism Dock while open so Light/Dark switches update the open control center instantaneously.

## [1.0.11] - 2026-12-27 (Native DSH theme/light-mode parity, Shadow DOM styles & layout anchoring)

- **Prism Dock Shadow DOM Styles (`studio-panel.js`)**: Added complete dark & light Shadow DOM rules for the 9 previously unstyled classes (`.op-theme-gallery*`, `.op-shortcut-row`, `.undo-shortcut`, `.placement-notice`) so Theme Gallery cards and swatches render cleanly inside `Ctrl+Alt+O`, and added an automated regression test verifying every rendered Shadow DOM class exists in `SHADOW_CSS`.
- **Universal Host Token Bridge (`tokens.css`)**: Mapped all `--op-*` overlay variables onto DSH's live `--dsw-*` tokens whenever `palette="host"` or third-party theme yield (`ext-theme-yield="1"`) is active, so Stock DSH Dark/Light, Codex UI, and other community themes integrate naturally without dark hardcoded fallbacks (Cyrene `--cy-*` bridge layers cleanly on top).
- **Light-Mode Porcelain Parity (`overview-card.css`, `context-annotations.css`)**: Restored crisp porcelain light surfaces and soft shadows on the Overview Card, topbar toggle icon, Session Outline dialog (`#op-prism-outline`), Artifact Picker (`#op-prism-artifacts`), and Reading Return pill (`#op-reading-return`).
- **DSH Layout-Aware Floating Anchoring (`session-guards.js`, `telemetry.css`, `reading-nav.js`, `context-annotations.js`)**: Dynamically anchor the context-guard reminder banner above `[data-composer-card]` (`z-index: 1080`, tracked via `ResizeObserver`) so tall multi-line drafts are never covered, and auto-shift `#op-reading-return` and `#dsh-prism-ann-basket` clear of open DSH right sidebars and bottom-right desktop pets (`dsh-pet` / Prism mascots).

## [1.0.10] - 2026-12-27 (CSS token parity, on-demand DOM observers & bundle trim)

- **CSS Token & Light-Theme Parity (`tokens.css`, `workbench.css`)**: Bridged all 15 previously undefined `--op-*` aliases (`--op-radius-sm/md/lg`, `--op-font-sans`, `--op-font-mono`, `--op-code-font`, `--op-surface`, `--op-text`, `--op-muted`, `--op-line`, `--op-iris/amber/cobalt`, light/dark `--op-diff-add/del`) so corner scales, body/code fonts, and light themes (`Daylight Crystal` / `Warm Alabaster Light`) apply consistently to Model Picker, Overview Card, Telemetry HUD, Inline Diff, Side Stage, Prompt Hints, and Theme Gallery; added `prefers-reduced-motion` guard for `op-codex-flow-pulse` and `corner-shape: round !important;` on `.op-side-stage-annotation-count`.
- **On-Demand Observers & Timers (`side-panel-vtabs.js`, `prompt-hints.js`, `codex-flow.js`, `non-git-diff.js`, `omni-preview.js`, `side-stage.js`, `session-guards.js`)**: Controllers now connect `document.body` `MutationObserver` and polling intervals only when enabled and active, immediately disconnecting when turned off (zero idle/disabled overhead during AI streaming); `side-panel-vtabs` and `codex-flow` update attributes incrementally without teardown thrash, and `non-git-diff` skips DOM queries when no host diff bridge exists.
- **Bundle & Repo Hygiene (`context-estimator.js`, `scripts/build.mjs`, `.gitignore`)**: Extracted the 25-line `estimateDshContextTokens` helper so the unused legacy `createLiquidVialController` (~13 KB) is no longer bundled into `client.js`; hardened `.gitignore` against `*-transaction/`, `install-preview*/`, and `*-latest.stdout.txt`.

## [1.0.9] - 2026-12-27 (Defensive diff/identity fixes & audit hardening)

- **Non-Git Diff Parser (`src/client/features/non-git-diff.js`)**: Reject empty/invalid `stepIndex`, structured line numbers, and diff statistic counts instead of coercing `null`/`''` to `0`; preserve unified diff metadata markers (`diff `, `index `, `\ No newline at end of file`, `Binary files `, `GIT binary patch`), ignore trailing split newline artifacts, guard `isNewFile` against hunk body lines, and deduplicate integer validation helpers.
- **Model Picker & Telemetry Identity (`model-picker.js`, `session-telemetry.js`)**: Normalize numeric reasoning effort IDs with clean fallback when `defaultEffort` is empty, and apply `sameSessionId` consistently across session list highlighting and `/compact` stale-session checks.
- **Session Outline & Hot Reload Audit Fixes (`context-annotations.css`, `hot-reload.js`, `main.js`)**: Restore visible hover/focus highlight on Session Outline rows and search input over resting `!important` glass rules; make `Ctrl+R` / `F5` hot-reload interception yield cleanly when Prism is disabled, repeating, or composing (`keyCode === 229`).

## [1.0.8] - 2026-12-25 (Smooth caret scroll clipping, flat-bundle hardening & zero-dep test suite)

- **Smooth Caret (`#dsh-prism-caret`)**: Intersect caret bounds with all scrolling/clipping ancestor containers (`overflow` / `contain`) and the viewport in `src/client/features/smooth-caret.js` so the fixed-position caret never floats outside a scrollable Lexical composer or `<textarea>` when long text is scrolled out of view; trim partial-edge height cleanly and watch the nearest clipping ancestor via `ResizeObserver`.
- **Flat-Bundle Hardening**: Resolved 3 factory-scope helper function collisions (`str`, `attr`, `getService`) between `src/client/features/non-git-diff.js` and `src/client/features/omni-preview.js` in built `client.js`, and added a build-output regression gate enforcing zero duplicate factory-scope functions.
- **Zero-Dependency Test Suite**: Moved the JSDOM-only battery script to `test/preview35-battery-dom.mjs`, added zero-dep unit tests for custom `contextGuardThreshold` / `evaluateBatterySaving` boundaries and smooth-caret ancestor scroll clipping, fixed Windows CRLF regex matching in `preview108-wallpaper-engine-adapter.test.mjs`, and aligned `horizon-overview.test.mjs` with auto-collapsed Overview mode.

## [1.0.7] - 2026-12-22 (Session Outline host override)

- Raise only the Prism Session Outline surface declarations so DSH host dialog rules cannot erase the optical border, glass fill, rim, and row layers.

## [1.0.6] - 2026-12-22 (Session Outline Chromium fallback)

- Add non-color-mix() rgba/gradient fallbacks so the Prism outline glass surface remains visible in embedded DSH Chromium builds.
- Preserve the existing optical theme override when color-mix() is available.

## [1.0.5] - 2026-12-22 (Prism session outline surface cohesion)

- Align the Session Outline dialog with the rest of Prism's optical surfaces: themed glass layers, visible accent rim, backdrop tint, and clearer row depth.
- Keep the existing outline markup, keyboard navigation, filtering, and reduced-motion behavior unchanged.

## [1.0.4] - 2026-12-22 (Page and host hot reload)

- Tear down Prism listeners, surfaces and build markers on `pagehide` so a refreshed DSH document mounts a clean full client.
- Intercept `Ctrl+R` / `F5` while Prism is active, ask `dsh-unlag` to replace running plugins, then refresh only after a replaceable host response.
- Add a single-flight host bridge and a System-panel action with pending-plugin and unavailable-host feedback.

## [1.0.3] - 2026-12-22 (Optical session outline surface)

- Restyle the Session Outline dialog with Prism smoked glass, accent sheen, clearer focus states, compact index badges and layered list rows.

## [1.0.2] - 2026-12-22 (Persistent model provider filter)

- Remember the existing model-picker provider tab locally between openings, with stale-provider and storage failure fallback to All.

## [1.0.1] - 2026-12-22 (Stream fallback mode)

- Expose native/fallback/off stream-fade mode metadata and clear fallback state on teardown.
- Keep CSS.highlights fallback fail-open and reduced-motion safe.

## [1.0.0] - 2026-12-22 (Formal release)

- Freezes the DSH Obsidian Prism port after preview.115: completed optical skin, Context Vial telemetry & optional quota windows, native file preview, non-Git Diff, Side Stage review, universal appearance conflict guards, Wallpaper Engine coexistence, and local preference persistence (including periodic model grid toggle).

## [1.0.0-preview.114] - 2026-12-22 (Side Stage annotations)

- Adds keyboard-accessible line annotations and panel discovery helpers while preserving default review text.

## [1.0.0-preview.113] - 2026-12-22 (Diff and preview optical feedback)

- Adds tone-aware inline diff accents and a transient Omni preview opened state with reduced-motion fallback.

## [1.0.0-preview.112] - 2026-12-22 (Context Vial quota layer & Theme Gallery metadata)

- Reads optional DSH quota projections (five-hour/weekly) with fail-open normalization and compact remaining bars.
- Add local theme descriptions, mode tags, accessible titles, and a two-line gallery card preview without remote downloads or DLC.
- Keep theme patches private to the existing click handler and expose only safe presentation metadata to renderers.

## [1.0.0-preview.110] - Unreleased (Omni native preview v2)

- Expand the stock-first Omni preview adapter from text-only links to safe local text, image, media, and PDF/document links.
- Carry host-provided byte size and MIME metadata without reading files; refuse files over 200 MiB before calling the host provider.
- Add format descriptors and accessible kind labels for text, image, media, and document preview buttons.
- Preserve session identity, sensitive-path blocking, no-network behavior, and native DSH provider precedence.

## [1.0.0-preview.71] - Unreleased (Model snapshot aliases)

- Accept `providers` / `selection` snapshot shapes and provider/model ID, name and item aliases in the unified model picker.

## [1.0.0-preview.70] - Unreleased (Wallpaper duplicate names)

- Normalize wallpaper names by trimming and case folding before duplicate detection and same-name replacement.

## [1.0.0-preview.69] - Unreleased (Session statistic filters)

- Reconcile stale session-statistic filters against live facets so removed or renamed values cannot leave the filter state stuck.

## [1.0.0-preview.47] - Unreleased (Session-scoped annotations)

- Clear the annotation basket, selection pill and context menu when DSH switches sessions. A new session never inherits quotes or notes from the previous conversation.

## [1.0.0-preview.46] - Unreleased (Workbench scrolling and code folding)

- A second middle click now stops cruise scrolling instead of restarting it. Preserve clicks on links, buttons and other controls, including controls inside open shadow roots.
- Stop autoscroll on pointer cancellation or when the page becomes hidden. Ignore unrelated touch movement and cancellation.
- Remove Prism's sticky code header on teardown, streaming or block removal. Ignore obsolete fold buttons and preserve unrelated controls and pre-existing header styles.
- Re-scan code blocks after text, diff-state, banner, movement or button changes. Fold controls now update line counts and remount beside the live block without duplicates.

## [1.0.0-preview.45] - Unreleased (Studio interactions)

- Keep Studio search and global shortcuts out of IME composition, including key events without an isComposing flag.
- Record shortcuts only while the recorder button has focus. Leave chat, search and CSS editor shortcuts alone, and ignore obsolete record, reset and undo buttons.
- Keep keyboard focus when adjusting wallpaper sliders. Flush queued updates when a drag ends or loses capture, and discard drag state on tab changes or close.
- Restore the original dock width after a canceled resize. Only the initiating pointer can resize or commit the width, and detached grips cannot change settings.
- Detect shortcut conflicts regardless of modifier order during recording and import, without rewriting existing preferences.

## [1.0.0-preview.44] - Unreleased (Artifact and outline navigation)

- Revalidate the single writable composer, session and insertion point after the artifact picker closes and again after focus. Do not insert a path into a reused editor, a new selection or a replaced rich-text node.
- Preserve the artifact search when path insertion fails, so Copy path stays available without retyping the filter.
- Keep the open artifact search in sync with added, renamed and removed tabs and changing file paths, including entries outside the eight-card preview.
- Recheck turn and message IDs before navigating to repeated prompts. Ignore stale outline buttons after reopening the dialog.
- Leave legacy IME events (key code 229) alone in Alt+Arrow navigation and the Alt+Shift+L outline shortcut.
- Scope dismiss and cancel events to the artifact picker or return mark that created them, so late events cannot close a replacement.

## [1.0.0-preview.43] - Unreleased (Context actions and telemetry)

- Do not intercept reminder buttons or unrelated percentage labels when the native stats dock is absent. Shift-click still reaches DSH.
- Check the active session and empty composer again after focus for both /compact buttons. Preserve existing drafts and never insert into a foreign editor or selection.
- Keep pending clipboard operations local to one context reminder. Switching sessions no longer disables or dismisses the next reminder, and detached buttons are inert.
- Refresh speed, latency, cache, model and context details in place even when total usage and turn counts have not changed.
- Round latency and model/tool time consistently at minute boundaries (for example, 119999 ms now displays as 2m0s instead of 1m60s).

## [1.0.0-preview.42] - Unreleased (Annotation interactions)

- Keep a draft note open when Escape cancels IME candidates. Ignore repeated confirmation from a closed note.
- Scope context menu actions to the clicked message instead of using leftover selections from another turn or the sidebar.
- Cancel the delayed selection toolbar on Escape, a new pointer press or a context menu. Only primary-button selection can open it.
- Route notes and quick quotes to a single visible composer in the current session. Fall back to copying if the target changes, is ambiguous, or a rich-text selection would be replaced.
- Scope draft restoration, input and send detection to the same active composer. Ignore submit buttons in other sessions and recheck the editor after focusing it.

## [1.0.0-preview.41] - Unreleased (IME focus guard)

- Keep strict input focus from blurring the composer when an IME reports candidate confirmation as legacy keyCode 229.

## [1.0.0-preview.40] - Unreleased (IME composer guard)

- Preserve a saved composer draft when an IME reports candidate confirmation as Enter with legacy keyCode 229; ordinary Enter submission remains unchanged.

## [1.0.0-preview.39] - Unreleased (Annotation input)

- Keep inline annotation notes open while an IME confirms a candidate; Enter commits only after composition ends.

## [1.0.0-preview.38] - Unreleased (Unified picker and reading navigation)

- Let the input method handle Enter, ArrowDown and Escape while composing a search, without selecting a model, moving focus or clearing the query.
- Refresh filtered results, provider tabs and model actions after directory renames or effort changes, including same-size replacements. Keep the search field and slider mounted.
- Restore the host selection when model or effort changes fail, so the same choice can be retried. Ignore late failures from superseded requests.
- Discard a reading return mark if its message became hidden, collapsed, or was reused for a different prompt with the same prefix.
- Keep outline and artifact search open when Enter confirms an IME candidate, including engines reporting key code 229.

## [1.0.0-preview.37] - 2026-12-20 (Model picker recovery)

- Leave DSH's model search and choices visible when no model is selected, the current provider/model is missing or the native search already has focus.
- If the Prism panel fails to mount or its list is clipped out of view, restore the original menu for this opening. Retry the unified picker only on a subsequent opening with a valid selection.

## [1.0.0-preview.36] - 2026-12-20 (Native artifact preview and Diff)

- Open explicit file paths and same-session DSH file resources through Better Sidebar from Overview → Artifacts → View all.
- Check Git status only on request, match the repository and actual changed path, then use the native Diff tab and its inline renderer. Handle unstaged, staged-only and untracked changes.
- Cancel pending work on dismissal. Keep copy, insertion and navigation available without a sidebar or a matching change.

## [1.0.0-preview.35] - 2026-12-20 (Low-power ambient coordination)

- Propagate the existing low-battery saver to wallpaper video, Matrix Ripple, and Prism pixel mascots.
- Pause only transient animation; saved media, themes, mascot selection, and user settings remain unchanged.
- Restore each effect when charging resumes, with visibility and blur guards still taking precedence.

## [1.0.0-preview.34] - 2026-12-20 (Capacity vs. personal reminders)

- Distinguish the fixed 85% capacity warning and the selected reminder in the telemetry bar. Merge matching marks, show reminder-off explicitly, and reflect imported thresholds in Studio.
- Keep dismissals per session; missing pressure data no longer re-arms a dismissed reminder. Changing the threshold starts a new reminder cycle. No automated /compact.

## [1.0.0-preview.33] - 2026-12-20 (Conversation and artifact navigation)

- Open the loaded-question outline from Overview. Return to the last reading position once, without a persistent scroll lock.
- Keep the eight-row preview, and search all loaded documents and native tabs, including same-name and long-title entries. Resolve the active session and target again before jumping.
- Only explicit host paths can be copied or inserted as plain text into a supported editor. Existing tabs use the native focus API. No automatic sends.

## [1.0.0-preview.32] - 2026-12-20 (Find and control Prism Studio)

- Search settings by English or Chinese terms. With focus on the panel outside an editor, use / to search or 1–6 to switch tabs.
- Cancel recording on close, navigation, blur, timeout or Escape; ignore key repeats and composition, check conflicts and undo the last shortcut change.
- Opt into an adjustable right dock under System & Compatibility. The centered layout remains the default and fallback for a busy sidebar or limited space.

## [1.0.0-preview.31] - 2026-12-20 (Shortcut & Telemetry Controls)

### Added
- Added click-to-record Prism Studio shortcuts with conflict detection, Escape cancellation, and default restoration.
- Added a configurable context reminder threshold (75%, 85%, or 90%).
- Added telemetry card ordering and per-card hide switches; these affect presentation only and never alter DSH session metrics.

### Verified
- Full Node suite and DOM compatibility checks pass after the preview.31 changes.

## [1.0.0-preview.30] - 2026-12-20 (Reading Flow & Lossless Share Export)

### Added
- Added a searchable loaded-conversation outline with guarded Alt+Shift+L opening and Alt+Up/Down navigation that never captures text fields, menus, or the Prism Studio.
- Added sticky DSH code banners and scroll-anchor compensation for long-code folding.
- Added real multi-page PNG share-card export with page controls and page numbers.

### Fixed
- Annotation source text now keeps line breaks and is no longer silently shortened before insertion.
- Share-card wrapping is grapheme-aware and handles CRLF/CR input consistently.

### Verified
- 77 automated Node tests, 5 preview.30/31 boundary tests, and 29 DOM regression checks pass.

## [1.0.0-preview.29] - 2026-12-19 (Runtime Hardening & Lifecycle Cleanup)

### Fixed
- Hardened annotation basket delivery so clipboard failures and concurrent edits never silently discard notes.
- Cleaned full-message extraction to avoid duplicated nested bodies and tool/thinking output.
- Reworked streaming/code-fold observers for subtree lifecycle changes, virtualization, and teardown without stale observers.
- Fixed overview artifact filtering, virtualized artifact replacement, and explicit SVG sizing.
- Hardened per-session draft save/restore and /compact behavior so unsent text is never overwritten or incorrectly cleared.
- Closed wallpaper IndexedDB handles and guarded async work during disposal.
- Made plugin hot-reload disposal idempotent and exposed the exact build version in Prism Dock.

### Verified
- 72 automated Node tests and 29 DOM regression checks pass on DSH 0.3.0-rc.4 compatibility fixtures.
## [1.0.0-preview.28] - 2026-12-19 (Overview Card Exploded SVG Fix + Deep Polish & Performance Sweep)

### Fixed
- **Overview Card Exploded Artifact SVG Icons & Noise (`src/client/features/overview-card.js`, `src/client/styles/overview-card.css`)**:
  - Fixed artifact row `<svg class="op-ov-ico">` inside `.op-ov-item` missing explicit `width`/`height` attributes and CSS sizing (which previously only matched `.op-ov-row > svg.op-ov-ico`), causing artifact icons to explode to `300×150px` white blobs covering the entire `产物文档` list.
  - Filtered `[data-changed-files]` edit-count summary bars (`已编辑 N 个文件`) out of `scanArtifacts` so `产物文档` strictly lists genuine artifact/plan/presented document cards.
- **Workbench Code Fold & Streaming Observer (`src/client/features/workbench-enhancer.js`, `src/client/styles/workbench.css`)**:
  - Stopped appending `.op-code-fold-btn` directly inside React-owned `<pre>` nodes (which polluted copied code and got clipped under the collapsed fade mask); now mounts cleanly in `[data-code-block-banner]` or an external sibling bar, skipping diffs & active streaming blocks.
  - Eliminated global `characterData: true` observation on `document.body`; now scopes `characterData` observers strictly to live `[data-streaming]` / `[data-chat-running]` nodes for true 0% idle overhead.
  - Removed jittery `op-panel-unfold` animation on `[data-step-process-body]` that re-triggered during virtualized scrolling.
- **Ch29 Optical Surfaces (`src/client/styles/surfaces.css`)**:
  - Removed nested box-inside-box double borders on `[data-step-process]` and `[data-tool]` inside `[data-turn-process]`, keeping single-layer optical restraint.
  - Added DSH `0.3.0`'s real `[data-row-key][class*="_selected_"]` selector so the sidebar active accent blade renders reliably.
- **Conversation Context Menu & Annotation Basket (`src/client/features/context-annotations.js`)**:
  - Stopped intercepting right-clicks on DSH native context triggers, tool/thinking/approval cards, buttons, and media.
  - Prevented silent loss of annotation basket items when composer insertion falls back to clipboard, re-clamped inline note input to viewport bounds, and extracted clean message bodies (`.markdown-body` / `[data-message-bubble]`) for Copy Full Message & Share Cards.

## [1.0.0-preview.27] - 2026-12-17 (Cyrene Pink Thinking Shimmer Preservation)

### Fixed
- **Cyrene Thinking Indicator Coexistence (`src/client/styles/tokens.css`, `src/client/styles/surfaces.css`)**:
  - Preserved `dsh-theme-cyrene`'s `--cy-brand` / `--cy-brand-hover` pink/lavender shimmer tokens on `--dsw-alias-label-deep-diving` and `--dsw-alias-label-deep-diving-shimmer` (plus streaming `[data-step-process]` / `[data-turn-process]` rim tint) whenever `html[data-cyrene="on"]` is active alongside Obsidian / Warm optical palettes, so `♪ 与你一起，我们无所不能 / 用时…` stays Cyrene pink instead of turning Obsidian cobalt blue.

## [1.0.0-preview.26] - 2026-12-17 (1:1 Antigravity Obsidian Prism Context Vial HUD Parity)

### Redesigned
- **Context Vial & Telemetry Popover (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`, `src/shared/i18n.js`)**:
  - Rebuilt the popover to match Antigravity Obsidian Prism's compact horizontal Swiss HUD 1:1 (~452×265px instead of a tall stacked column):
    - **Full-height left Vial Rail** (`CTX XX%` header, `94×204` WebGL2 physical shallow-water glass vial with dynamic laser scale ticks, and bottom `tok/s` readout) separated by a crisp vertical hairline with zero nested double-box padding.
    - **Right Dashboard Row 1**: `上下文窗口` title + compact Vial/Bar icon toggle + `✦ 压缩` (`/compact`) pill in one sleek row (drag horizontally to slosh).
    - **Right Dashboard Row 2**: Bold percentage + inline `已用 · XX% 剩余` + right-aligned `used / ceiling` capacity.
    - **Right Dashboard Row 3**: Active model indicator (`● Claude Opus 5.5 · pico` etc., dynamically detected from DSH projection/composer; switches on hover to exact segment breakdown) + 5px 3-segment context bar with 85% marker + compact `● 系统 ● 消息 ● 工具` legend.
    - **Right Dashboard Row 4**: Single-row 3-column horizontal metric cards (`速度` with turns/steps, `延迟` with TTFT & LLM/Tool wall times, `缓存` with clickable `均值 / 单次` badge).
    - **Right Dashboard Row 5**: Compact `会话用量` footer with emerald token badge, `[ 本会话 | 全部 ]` segmented switch, two Antigravity-style slim gradient progress bars (`缓存命中` & `窗口余量`), and inline All-Sessions rollup + clickable session jump without tearing down the WebGL2 vial.

## [1.0.0-preview.25] - 2026-12-17 (Bottom Telemetry Dock Unified Click & Capsule Binding Fix)

### Fixed
- **Unified Bottom Session Telemetry Click Interception (`src/client/features/session-telemetry.js`)**:
  - Removed the `preview.22` bypass on `[data-composer-stat="activity"]` (`3 轮 77 步 · 249 tok/s`) and `[data-composer-stat="usage"]` (`14.5M tok · 缓存命中 95%`), so normal left-clicking **any** part of DSH's bottom telemetry dock opens Obsidian Prism's unified WebGL2 Context Vial + Throughput Sparkline + TTFT/Wall-time + All-Sessions HUD (`Shift+Click` continues to open DSH's native popover).
  - Included `sessionId` in dock binding effect dependencies, enabled `characterData: true` observation, and accepted `[data-composer-dock]` as soon as any `[data-composer-stat]` or `<button>` mounts so switching sessions never drops capsule binding.
- **Bottom Telemetry Capsule Framing (`src/client/styles/telemetry.css`)**:
  - Added `width: fit-content; margin-inline: auto;` and crisp smoked-glass hairline contrast so the optical capsule cleanly wraps all 3 pills (`ActivityPill`, `UsagePill`, `ContextMeter`).

## [1.0.0-preview.24] - 2026-12-17 (Critical DSH 0.3.0 Startup & Cyrene Coexistence Hotfix)

### Fixed
- **Critical Classic `<script>` Global Scope Collision (`scripts/build.mjs`, `client.js`)**:
  - In DSH `0.3.0`, `MainScriptRealm` loads every plugin's `client.js` as a classic `<script src="...">` tag in the same global lexical environment. Because `dsh-theme-cyrene` declares top-level `const MODULE_ID = 'dsh-theme-cyrene'`, our previous top-level `const MODULE_ID` / `const VERSION` outside `window.__ModuleLoader__.load(...)` threw `SyntaxError: Identifier 'MODULE_ID' has already been declared` at parse time — stalling DSH startup and preventing `dsh-obsidian-prism` from executing at all.
  - Moved `MODULE_ID` and `VERSION` strictly inside `factory(require)` so `client.js` has **zero** global top-level declarations; now immune to colliding with `dsh-theme-cyrene`, any other plugin, or `dsh-unlag` / HMR script reloads.
- **DSH `0.3.0` Host Wallpaper Route Contract (`src/host/index.js`)**:
  - Replaced duplicate `exact` + trailing-slash `prefix` (`/api/dsh-obsidian-prism/wallpapers/`) registrations with a single DSH `0.3.0`-compliant `{ kind: 'prefix', path: '/api/dsh-obsidian-prism/wallpapers', auth: 'anonymous', handler }` route (no trailing slash), fixing wallpaper media matching (`pathname === prefix || pathname.startsWith(prefix + '/')`) and anonymous `<img>`/`<video>` loading.
- **Rebuild-Safe Singleton Owner Guard (`src/client/main.js`)**:
  - Verified `#dsh-obsidian-prism-styles` is still mounted before short-circuiting duplicate `apply()` calls, ensuring clean re-mount if the host rebuilds `<head>` during a hot reload.
- **Regression Verification (`test/build-output.test.mjs`)**:
  - Added a `node:vm` MainScriptRealm regression test that loads `const MODULE_ID = 'dsh-theme-cyrene'` followed by two consecutive evaluations of `client.js` in the same shared global realm.

## [1.0.0-preview.23] - 2026-12-17 (Obsidian Prism v1.1.0 Craftsmanship Overhaul — 6 Major Pillars)

### Upgraded / Added
- **1. Ch29 Full-Site Native Optical Skin & Micro-Icon Polish (`src/client/styles/surfaces.css`)**:
  - Styled DSH `0.3.0`'s real semantic surfaces with restrained Obsidian Prism optics (zero harsh frames, zero `:has()`): left sidebar workspace headers & active session blade (`[data-sidebar-list-area] [data-row-key]`), thinking/step process cards (`[data-step-process]`, `[data-turn-process]`) with streaming accent aura, tool call cards (`[data-tool]`, `[data-program-call]`), permission approval cards (`[data-approval-key]`), studio code blocks / blockquotes / tables, and GPU micro-transitions on fold chevrons and sidebar toggles.
- **2. Prism Dock v3 Swiss Optical Control Center (`src/client/studio-panel.js`)**:
  - Replaced the plain single-column drawer with a two-column **Prism Dock v3** workspace (`Ctrl+Alt+O`): left navigation rail with SVG icons & active prism blade across 6 focused tabs (`外观光学` / `壁纸工坊` / `动效与流光` / `工作台交互` / `桌宠与遥测` / `系统与兼容`), live **Optical Specimen preview card**, visual 3-card palette swatches + 5 accent color dots, monochrome graphite segmented controls (Four Zeros restraint), per-tab scroll memory, and smooth zero-teardown slider dragging.
- **3. Velvet Stream Choreography (`src/client/features/workbench-enhancer.js`, `src/client/styles/workbench.css`)**:
  - Upgraded 5-level `CSS.highlights` ink feathering (`op-stream-f0..f4`) with 52ms coalesced batching and scoped incremental `characterData` slice tracking strictly inside active DSH `[data-streaming]` / `[data-chat-running]` containers, plus smooth GPU unfold reveal on `[data-step-process-body]`.
- **4. Bottom Telemetry Capsule Skin + Live Throughput & Latency Speed Card (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`)**:
  - Styled `[data-composer-dock]` with a translucent smoked-glass optical capsule frame harmonized with Wallpaper Mica tinting.
  - Added a live SVG Throughput Sparkline & Latency Card inside the Context Vial popover displaying Latest TPS, 5-Step Rolling Avg, TTFT (`sessionStats.ttftMs / ttftSteps`), and LLM / Tool wall times — updated **in-place** with zero WebGL2 teardown.
- **5. Wallpaper Studio Mica Sampler, Multi-Wallpaper Library & Admire Mode (`src/client/features/wallpaper.js`)**:
  - Added an L1 5-Zone Mica downsampler (`30×17` offscreen canvas) deriving APCA-safe `--op-mica-side`, `--op-mica-input`, and `--op-mica-accent` CSS variables automatically from the active image/video.
  - Upgraded IndexedDB storage to a 12-item local Wallpaper Library with auto-generated `160×96` thumbnails (seamless migration from v1 single wallpaper) and 1-click switching/removal in Prism Dock v3.
  - Added one-click **Wallpaper Admire Mode** (`Alt+Shift+W` or Dock button; press `Escape` or click anywhere to exit).
- **6. Annotation Basket, Enhanced Conversation Context Menu & HiDPI PNG Share Card (`src/client/features/context-annotations.js`, `src/client/styles/context-annotations.css`)**:
  - Highlight any text inside a DSH turn to open the floating Selection Action Pill: add numbered (`①②③…`) notes inline to the floating **Annotation Basket** and fill all revisions into DSH's composer in 1 click, quick-quote into composer, or open the Share Card Exporter.
  - Right-click any conversation turn/bubble/code block (`Shift+Right-Click` keeps stock menu) for Copy Selection / Copy Code / Copy Full Message / Annotate / Quick Quote / **Export 2× HiDPI PNG Share Card** (Obsidian, Alabaster, and Porcelain themes with clipboard PNG copy & download).
- **Verification**: Added `test/v110-upgrades.test.mjs` (`67 / 67` tests passing).

## [1.0.0-preview.22] - 2026-12-17 (Full Self-Audit & Stability Bugfix Pass)

### Fixed
- **Studio Panel (`src/client/studio-panel.js`)**:
  - Fixed full drawer DOM teardown during `<input type="range">` drags and toggle clicks: preserved `.body.scrollTop` across re-renders and deferred full drawer re-renders until slider drag finishes, keeping wallpaper sliders 100% smooth without losing pointer capture or jumping scroll position back to the top.
- **Session Telemetry & WebGL2 Vial (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`)**:
  - Eliminated WebGL2 context teardown/recreation every 2.2 seconds during streaming: live popover updates now mutate percentages, breakdown bar widths, legend tokens, KPI tiles, book equivalents, and `vialInst.setLevel()` **in place** without destroying the `<canvas>` or resetting hover state.
  - Stopped hijacking DSH `0.3.0`'s native `[data-composer-stat="activity"]` and `[data-composer-stat="usage"]` dialog buttons (and allowed `Shift+Click` to open DSH's native ContextMeter dialog), while keeping clicks on the ContextMeter `%` ring/dock opening Prism's WebGL2 Vial HUD.
  - Added live DSH `0.3.0` `sessionStats` projection reading via `sessions.binding(id).session.projections.faceOf('sessionStats')` (since `sessionStats` is excluded from `sessions.list` summary rows) so Turns, Steps, and decode TPS populate accurately.
  - Raised `#dsh-prism-pulse-popover` `z-index` from `95` to `1150` so it never hides behind DSH `0.3.0` overlays/dialogs (`z-index: 1100`).
  - Properly tracked and invoked Cordis `ctx.inject` & `slots.inject` disposers on plugin teardown.
- **Model Picker (`src/client/features/model-picker.js`)**:
  - Narrowed `ctx.inject` dependencies strictly to `['slots', 'modelDirectories']` (removing unused `sessions`/`remote`/`remote.session` gates that could prevent mounting) and properly disposed all Cordis registrations on teardown.
  - Prevented `mousedown` focus blur on `.op-mp-track` so dragging the effort slider never triggers DSH `0.3.0` `ModelSelect.onBlur` menu dismissal.
- **Settings Rows (`src/client/settings-rows.js`)**:
  - Mounted Prism's native settings rows into DSH `0.3.0`'s dedicated Display group (`settings.general.group.display.item`) with automatic fallback to `settings.general.item` on DSH `0.2.x` (zero duplicate rows), and properly disposed all slot/inject registrations on teardown.
- **Overview Card (`src/client/features/overview-card.js`)**:
  - Fixed DSH `0.3.0` DockKit right-sidebar open detection to match React's boolean `[data-sidebar-right-open]` attribute (rendered as `""` or `"true"`), ensuring the Overview Card reliably yields whenever the right sidebar opens.
  - Stopped calling `syncTopOffset()` (`getBoundingClientRect()`) on every 650ms poll when nothing changed, and disposed `ctx.inject` on teardown.
- **Composer Draft Guards (`src/client/features/session-guards.js`)**:
  - Strictly scoped composer input lookup to `[data-composer-card]` (never touching unrelated `<textarea>` / `[contenteditable]` inputs in settings or modals).
  - Removed unsafe `el.textContent = ...` direct DOM mutation on Lexical contenteditable editors, stopped stealing focus when the user is interacting elsewhere, and added a 280ms settle window so DSH `0.3.0`'s native `draft.ts` restoration always runs first without duplication.
- **Conflict Guard (`src/client/features/conflict-guard.js`)**:
  - Excluded official DSH core stylesheets (`@deepseek-ai/*`, `dsh-client-ui-*`, `dsh-theme-default*`) from unknown-theme CSS heuristics so stock DSH is never falsely flagged as a conflicting third-party theme.
  - Tightened external wallpaper detection (removed over-broad `[id*="wallpaper"]` selector) to prevent false positives on settings/input elements.
- **DSH `0.3.0` Selectors, Motion & Visual Polish (`src/client/features/ux-enhancements.js`, `src/client/features/prism-rim.js`, `src/client/features/motion-engine.js`, `src/client/styles/{tokens,workbench,motion}.css`)**:
  - Updated `strictInputFocus` composer detection (`uxIsComposerInput`) and `studio-composer` CSS to recognize DSH `0.3.0`'s `[data-composer-input]` and `[data-composer-card]`.
  - Restricted `prism-rim` to `[data-composer-card]` when present so stray legacy `[class*="_seat"]` wrappers never receive ghost borders.
  - Excluded CSS-anchored popup triggers (`aria-haspopup="menu"|"dialog"`) and menu/slider controls from `motion-engine` WAAPI press-scale so anchored menus stay jitter-free.
  - Softened `--dsw-specific-sidebar-wash-*` opacity (`7%`/`4%`), restored DSH `0.3.0`'s `0.5px` `--dsw-elevation-stroke-color` hairline on `--dsw-elevation-panel`/`--dsw-elevation-prominent`, and added `corner-shape: round !important;` to `.op-code-fold-btn` and `#dsh-prism-caret`.
- **Verification**: Added `test/audit-regressions.test.mjs` (`61 / 61` tests passing).

## [1.0.0-preview.21] - 2026-12-17 (DeepSeek Harness `0.3.0-rc.3` Full Compatibility)

### Fixed / Adapted
- **Host WebServer route registration (`src/host/index.js`)**:
  - Updated local wallpaper route mounting to use DSH `0.3.0`'s renamed `webServer.register(route)` API (with `scope.effect` disposer cleanup so reloads never hit duplicate-route errors, while retaining `registerRoute` / `addRoute` fallbacks for DSH `0.2.x`).
- **New DSH `0.3.0` design tokens & surface optics (`src/client/styles/tokens.css`, `src/client/styles/surfaces.css`)**:
  - Mapped DSH `0.3.0`'s new surface/elevation/glass tokens (`--dsw-alias-card-fill*`, `--dsw-alias-settings-card-stroke`, `--dsw-alias-hovercard-*`, `--dsw-alias-button-{elevated,floating,ghost-active}-*`, `--dsw-alias-appearance-selected-*`, `--dsw-specific-sidebar-glass-*`, `--dsw-specific-sidebar-tint/wash-*`, `--dsw-alias-scrollbar-*`, `--dsw-elevation-{soft,panel,prominent}`, `--dsw-radius-panel`, `--dsw-alias-turn-trigger-bg*`) across all 4 optical palettes.
  - Added `[data-message-bubble]` alongside `[class*="_bubble_"]` for Ch22 `prism` / `aura` user message bubbles, and styled DSH `0.3.0`'s native `[data-session-panel]` with Obsidian Prism smoked-glass optics.
- **Model Picker DSH `0.3.0` CSS Anchor Positioning & Plugin Detail Panes (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`)**:
  - Added `[data-model-menu]` recognition and preserved DSH `0.3.0`'s native CSS Anchor Positioning (`position-anchor: var(--dsh-model-anchor)`) by raising `maxHeight` without clobbering `top`/`bottom` during live search filtering.
  - Detected DSH `0.3.0`'s `conversation.input.model.pane` plugin detail panes (`role="group"` + `tabindex="-1"` without `searchbox`/`menuitemradio`) so Prism never hijacks or obstructs third-party model detail panes.
  - Scanned trigger effort spans cleanly from the trailing side while ignoring nested `[data-model-id]` badges.
- **Overview Card ↔ DSH `0.3.0` Native Session Panel & DockKit Right Sidebar (`src/client/features/overview-card.js`)**:
  - Automatically yields `#dsh-prism-overview-card` whenever DSH `0.3.0`'s native top-right `[data-session-panel]` or DockKit right sidebar (`[data-sidebar-right-open="true"]`) is visible so the two top-right cards never overlap.
  - Updated quick-action tab kinds to DSH `0.3.0`'s DockKit identifiers (`files`, `changes-review`, `terminal`) with `betterSidebar` & legacy fallbacks, and added `[data-presented-file]` / `[data-changed-files]` deliverable scanning.
- **Context Vial & Composer Draft Guards (`src/client/features/session-telemetry.js`, `src/client/features/session-guards.js`)**:
  - Prioritized DSH `0.3.0`'s official `[data-composer-dock]` / `[data-composer-stat]` status strip and `[data-composer-input][contenteditable="true"]` editor selector, plus English & Chinese fallback metric parsing.
- **Verification**: Added DSH `0.3.0` regression tests across `test/{build-output,horizon-overview,model-picker,session-telemetry}.test.mjs`.

## [1.0.0-preview.20] - 2026-12-12 (Locked-120fps Reasoning Effort Slider Drag Overhaul)

### Fixed / Optimized
- **Eliminated drag stutter & pointer lag on the Reasoning Effort Slider (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`, `src/client/features/slider-themes.js`)**:
  - **Direct 1:1 pointer tracking during drag**: Removed velocity-capped spring inertia (`MOTION_DRAG`) once the thumb is grabbed or dragged (`>= 3px`), eliminating rubber-band cursor lag while preserving the smooth ~180ms critically-damped `MOTION_SNAP` glide on release, tick clicks, and keyboard navigation.
  - **Pure GPU opposing-`translate3d` reveal clip (`.op-mp-fill-clip` / `.op-mp-fill` / `.op-mp-fill-inner`)**: Replaced both CSS `clip-path` + `backgroundSize` repaints and Canvas2D `cctx.clip()` per-frame redraws with atomic opposing GPU transforms so the thumb and fill edge glide in strict 120fps lockstep with zero layout or paint invalidation.
  - **Decoupled Canvas2D cadence & capped 1.5× DPR**: Procedural brand Canvas2D textures now paint calmly at ~24fps during active drag (~30fps when calm) instead of saturating Skia/D3D11 at 120fps on every `pointermove`, with DPR capped at `1.5` (44% lower pixel fillrate on 2× Windows scaling).
  - **Zero-allocation Canvas2D theme painters**: Cached static linear base gradients across all brand themes (`deepseek`, `xiaomi`, `qwen`, `openai`, `kimi`, `zcode`, `claude`), eliminated 14 per-frame `createLinearGradient()` calls inside Xiaomi speed streaks, batched Claude dark-mode highlights into 2 `fillStyle` passes (down from ~624/frame), and hoisted constant stroke/fill styles out of inner loops.
  - **Zero mid-drag `box-shadow` repaint & `MutationObserver` storms**: Moved `.op-mp-effort[data-max="1"]` glow onto a pre-rasterized GPU `::before` `opacity` layer, froze tick/value CSS transitions during `[data-dragging="1"]`, throttled `codex` 22-star DOM writes during drag, and updated the effort label via a persistent `Text` node (`Text.data`) instead of `.textContent` so crossing stops never fires `childList` `MutationObserver` callbacks across DSH or co-installed plugins.
  - Added regression test coverage in `test/model-picker.test.mjs` (`53 / 53` tests passing).

## [1.0.0-preview.19] - 2026-12-12 (Universal Plugin Coexistence & Automatic Conflict Guard)

### Added
- **Universal Plugin Coexistence & Conflict Guard (`src/client/features/conflict-guard.js`)**:
  - Automatically scans diverse DSH environments on startup and DOM mutations to recognize both well-known DSH ecosystem plugins (`dsh-theme-cyrene`, `@michengai/dsh-codex-ui`, `dsh-plugin-wallpaper-engine`, `dsh-codex-effort-slider`, `dsh-pet`, `dsh-better-sidebar`, `dsh-motion`, `dsh-unlag`, `dsh-context`) AND unknown third-party themes/skins/wallpapers via generic `data-plugin-css` & `--dsw-*` stylesheet heuristics.
  - **Automatic protection out-of-the-box**:
    - Guards against double Gaussian `backdrop-filter` blur GPU stalls (`data-dsh-prism-ext-glass="1"`) when an external glass engine (e.g. `dsh-codex-ui`) is active.
    - Respects `ev.defaultPrevented` on global hotkeys and yields legacy `Ctrl+Alt+X` whenever any external theme is detected.
    - Yields pre-hydration boot background (`src/host/index.js`) to any existing splash/boot-cover or glass host.
    - Adds `conflictMode` (`smart` / `host-first` / `prism-first`) in Studio Panel so users running Prism purely for interactive modules over any other theme can auto-yield global `--dsw-*` tokens cleanly.
  - **Studio Panel Compatibility & Diagnostics Card**: Lists every detected co-installed plugin with harmonized/overlap badges, 1-click conflict resolution buttons (e.g. switch to external theme or disable duplicate wallpaper), live rescan, and a privacy-safe **"Copy Diagnostic JSON"** button (also exposed as `window.__dshObsidianPrism.getConflicts()` / `getDiagnostics()`).
  - Added full unit test coverage in `test/conflict-guard.test.mjs`.

## [1.0.0-preview.18] - 2026-12-12 (Obsidian Prism Primary Optics + Cyrene Decorative Coexistence)

### Changed
- **Obsidian Prism leads global optical palette by default while keeping Cyrene's decorative elements intact** (`src/client/styles/{tokens,surfaces,overview-card,model-picker,telemetry}.css`, `src/client/features/prism-rim.js`):
  - Under `palette: 'obsidian'` or `'warm'` (default), Obsidian Prism takes full visual ownership of global `--dsw-*` colors, optical shadows, radii, scrollbars, smoked glass surfaces, volumetric Overview card, unified Model Picker, Context Vial, and Prism Rim—while preserving Cyrene's boot splash cover (`#cy-boot-cover` / `#cy-theme-splash`), sidebar flower emblem & wordmark, conversation line-art watermark (`[data-conversation-content]`), and thinking `♪` note (softly toning down `#cy-theme-ambient` wash to `0.16` so Obsidian Dark stays crisp).
  - Switching `palette` to `'host'` (`跟随宿主`) in `Ctrl+Alt+O` seamlessly yields global colors to Cyrene and activates the live `--cy-*` token bridge across every Prism overlay and Prism Rim.

## [1.0.0-preview.17] - 2026-12-12 (Remove Bottom Rainbow Glow & Full Live Coexistence with `dsh-theme-cyrene`)

### Changed
- **Completely removed the bottom rainbow horizon glow** (`#dsh-prism-aura`, `src/client/ambient.js`, `src/client/features/horizon-aura.js`):
  - Deleted the bottom WebGL2/CSS rainbow horizon aura layer and its three Studio controls (`darkAuraStyle`, `darkAura`, `ambientIntensity`) to keep the canvas clean and avoid clashing with `dsh-theme-cyrene`'s ambient backdrop and chat watermark. The top-right Overview card's volumetric light glow remains intact.
- **Full live coexistence with `dsh-theme-cyrene` (`html[data-cyrene="on"]`)**:
  - **Automatic global yield**: When `dsh-theme-cyrene` is active, `dsh-obsidian-prism` automatically yields all 76 `--dsw-*` palette tokens, radii, scrollbars, text selection, Windows title strip chrome, and the pre-hydration boot background script (`src/host/index.js`) so Cyrene's Yuebai/Chaoxi/Yelan palettes, splash cover, brand slot, thinking note, and chat watermark stay 100% untouched.
  - **Live `--cy-*` token bridge**: All Prism self-drawn components—the top-right volumetric Overview card (including its canopy glow, running halo, pointer rim, live dots & pulse bars), unified Model Picker popover, Context Vial & Telemetry popover, Context Guard pill, Smooth Caret, and optional `prism`/`aura` user bubbles—dynamically inherit Cyrene's live `--cy-*` variables and shift colors instantly when switching presets or light/dark mode.
  - **Cyrene-tinted Prism Rim**: When Cyrene is active, the pointer-proximity composer border glow (`src/client/features/prism-rim.js`) automatically switches from the 5-color rainbow to Cyrene's live `--cy-accent` / `--cy-brand` soft glow.
  - **Shortcut de-confliction**: Changed Prism's default theme toggle shortcut from `Ctrl+Alt+X` to `Ctrl+Alt+Shift+X` (and automatically yields legacy `Ctrl+Alt+X` when `data-cyrene="on"` is active), freeing `Ctrl+Alt+X` exclusively for Cyrene while keeping `Ctrl+Alt+O` for Prism Studio.

## [1.0.0-preview.16] - 2026-12-12 (Obsidian Prism v1.0.9 Feature Sync: Visual Accents, Session Guards & UX Enhancements)

### Added
- **Visual Optics Package (ported from Obsidian Prism `v1.0.9`)**:
  - **User Message Bubble Material (`bubbleStyle`: `classic` / `prism` / `aura`)** (`src/client/styles/surfaces.css`): On-demand prismatic hairline rim (`prism`) and dual-corner volumetric aurora wash (`aura`) targeting DSH `[class*="_bubble_"]` across all 4 light/dark palettes, with zero extra CSS overhead when `classic`.
  - **Foreground Gentle Idle Horizon Breathing (`horizon-aura.js`)**: Restored low-frequency dual-harmonic idle micro-motion (~12fps) in foreground focus (`motionLevel` `standard`/`ultra`), dropping straight to `0fps` deep sleep on blur, hidden tab, `motionLevel: 'off'`, or active low-battery saver.
  - **Dual Light Theme Porcelain Polish (`surfaces.css`, `telemetry.css`)**: Borderless floating light-theme vertical vial well (`.op-pulse-well`) and single-hairline light + `soft` corner menu/listbox framing without double borders.
- **Session Guards & Telemetry Package**:
  - **Cross-Restart Composer Draft Protection (`src/client/features/session-guards.js`)**: Automatically persists unsent input per session in `localStorage` (LRU 32), restores cleanly into empty composers across switches/restarts, and clears immediately upon send.
  - **Context High-Water `/compact` Guard (`src/client/features/session-guards.js`)**: Non-intrusive smoked-glass pill above the composer at >= 85% context usage with one-click `/compact` insert & per-session dismissal (auto-resets below 70%).
  - **Cache Hit Rate Latest / Avg Click Toggle (`src/client/features/session-telemetry.js`)**: Click the Cache Hit KPI tile in the telemetry popover to toggle between Session Average and Latest Turn cache hit rates.
- **Interactive UX & Power Package (`src/client/features/ux-enhancements.js`)**:
  - **Live `custom.css` Hot-Editor**: Edit and persist custom CSS right inside the `Ctrl+Alt+O` Studio panel with instant live injection and lossless removal on disable/dispose.
  - **Windows Middle-Click Hold/Cruise Autoscroll**: Smooth click-to-cruise or hold-and-drag scrolling with a smoked-glass circular reticle inside scrollable DSH panes (skips links/buttons/inputs).
  - **Strict Input Focus Guard** (opt-in) & **Low-Battery Transient Power Saver** (`navigator.getBattery()` <= 35% unplugged).
  - Added full unit test coverage in `test/v109-features.test.mjs`.

## [1.0.0-preview.15] - 2026-12-09 (Native Top-Header Slot Integration for Overview Toggle)

### Improved
- **Integrated Overview open/close toggle directly into DSH's native top-right session header bar** (`src/client/features/overview-card.js`, `src/client/styles/overview-card.css`, `src/client/main.js`):
  - Replaced the standalone floating right-edge handle with a native `28×28` icon button registered into DSH's official `conversation.session.header.utilities` slot (positioned immediately next to DSH's native right-sidebar expand button, right above the Overview card).
  - Clicking the native top-bar icon toggles the floating Overview window open/closed with the smooth right-to-left slide-in / left-to-right slide-out glide, displays active pressed styling and a live cyan running dot when subagents or background tasks are active, and auto-hides in plain chats (`auto` mode) or when the native right sidebar is expanded.

## [1.0.0-preview.14] - 2026-12-07 (Right-to-Left Drawer Glide & Edge Handle for Overview Card)

### Improved
- **Smooth right-to-left gradual slide-in & left-to-right slide-out on the Overview card** (`src/client/styles/overview-card.css`, `src/client/features/overview-card.js`):
  - Replaced vertical drop animation with a genuine right-to-left horizontal drawer glide (`translate3d(calc(100% + 22px), 0, 0)` → `translate3d(0, 0, 0)`, `340ms cubic-bezier(0.16, 1, 0.3, 1)` on entry, `250ms` exit with delayed `visibility` so slide-out never clips mid-flight), matching Antigravity & Codex's side overview cadence.
  - Added 2-frame initial paint deferral so first appearance and session switches always play the full right-to-left entrance glide.
  - Clicking the Overview header slides the card cleanly off to the right edge into a compact smoked-glass right-edge handle (`#dsh-prism-overview-edge-tab`) with live running pulse dot & count badge; clicking the handle glides the Overview card smoothly back in from right to left.

## [1.0.0-preview.13] - 2026-12-07 (WebGL2 Volumetric Horizon Glow & Top-Right On-Demand Volumetric Overview Card)

### Added
- **1:1 WebGL2 Volumetric Prism Horizon Glow** (`src/client/features/horizon-aura.js`, `src/client/styles/surfaces.css`):
  - Upgraded `#dsh-prism-aura` from flat CSS gradients to a faithful GPL-3.0 port of Obsidian Prism's `#version 300 es` WebGL2 volumetric horizon dispersion shader (`HORIZON_FRAGMENT_SHADER` + 5-stop Polar Silk prism, Abyssal Glow neon, warm terracotta, mono titanium, daylight ink wash, and anti-banding IGN dithering) with automatic Canvas2D pixel fallback.
  - Renders at `0.5x` DPR scale (`34%` bottom horizon canvas) and enters strict `0fps` static sleep when idle or blurred; wakes automatically for live DSH activity (`start` surge, `running` breathing glow, `awaiting-decision` amber wave, `complete` settling chime) and auto-yields when custom wallpaper is active.
- **Top-Right On-Demand Volumetric Overview Card** (`src/client/features/overview-card.js`, `src/client/styles/overview-card.css`, `src/shared/config-schema.js`, `src/client/studio-panel.js`):
  - Added Antigravity-style top-right floating Overview card with volumetric top canopy light, cyan-violet running breathing halo (`data-running="1"`), pointer-proximity prismatic border rim, and 1.5px glowing pulse bars on active subagents/tasks.
  - On-demand by default (`overviewCardMode: 'auto'` — configurable to `auto` / `always` / `off` in Prism Studio): hidden in plain chats, automatically appears when the active session has subagents, background tasks, or plans/artifacts, collapses to a compact pill on click, and yields automatically whenever DSH's native right sidebar is expanded or viewport width < 960px.
  - Wired strictly to live DSH services (`sessions`, `jobs`, `sidebarRight`, `betterSidebar`, `uiWorkspace`) with quick actions (`Review`, `Files`, `Terminal`, `Plugins`) and zero synthetic data.
  - Added comprehensive headless tests in `test/horizon-overview.test.mjs`.

## [1.0.0-preview.12] - 2026-12-06 (Unified Model Picker When No Model Is Selected Yet)

### Fixed
- **Unified the model picker when no model is selected yet** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - When `snapshot.current` is `null` (e.g. a fresh/unconfigured session), DSH skips the 2-row `role="menu"` root pane and opens `pane="model"` directly with `role="group"` containing native search & `menuitemradio` rows. Previously our bridge only matched `role="menu"` with `button[role="menuitem"]`, causing the menu to fall back to DSH's raw unstyled list before a model was chosen.
  - Now recognizes and styles both `role="menu"` and `role="group"` model panes identically, hides & losslessly restores native `pane="model"` children, avoids falsely pre-selecting the first model before the user picks one, and reveals the matching brand effort slider immediately upon selection.
  - Added full unit test coverage in `test/model-picker.test.mjs`.

## [1.0.0-preview.11] - 2026-12-05 (Zero Outer Menu Scrollbar & Sleek Arrowless Provider Bar)

### Fixed
- **Eliminated redundant outer vertical scrollbar on the model popover** (`src/client/styles/model-picker.css`, `src/client/features/model-picker.js`):
  - Switched outer `[role="menu"][data-op-mp-enhanced="1"]` to `overflow: hidden !important`, raised upward viewport cap from `480px` to `600px`, and made `.op-mp-root` (`flex: 1 1 auto; min-height: 0`) delegate vertical scrolling strictly to `.op-mp-list` so header, search, provider pills, effort slider, and trailing DSH toggle rows (e.g. Agent Team Collaboration) always display in full without clipping or nested scrollbars.
  - Removed `scrollbar-width: thin` from `.op-mp-providers` (which overrode `::-webkit-scrollbar` on Chromium 121+ and drew native Windows `◀ ▶` arrow buttons) so both `.op-mp-providers` (`4px` horizontal pill) and `.op-mp-list` (`5px` vertical pill) render clean arrowless Obsidian Prism scrollbars.

## [1.0.0-preview.10] - 2026-12-05 (Smooth Caret `Shift+Enter` Newline Tracking)

### Fixed
- **Fixed smooth typing caret failing to drop to the new line after pressing `Shift+Enter`** (`src/client/features/smooth-caret.js`):
  - Added `resolveContentEditableCaretBox()` handling all Chromium + Lexical newline quirks: `<br>` + trailing sentinel `<br>` pairs where `Range.getClientRects()` stays stuck on line 1, single trailing `<br>` soft breaks, empty subsequent paragraphs (`<p><br></p>`), and `\n`-terminated `pre-wrap` text nodes.
  - Added `ResizeObserver` on the active composer, `beforeinput` tracking, and a 2-frame follow-up sync on `Enter`/`Backspace`/`Delete` so upward composer growth and async Lexical `<br>` commits are tracked smoothly without lag.
  - Replaced invisible `\u200b` mirror marker with `|` in `<textarea>` measurement so trailing newlines never collapse line height.
  - Added headless regression unit tests in `test/phase2-motion.test.mjs`.

## [1.0.0-preview.9] - 2026-12-05 (Provider Bar Horizontal Progress Scrollbar & Mouse-Wheel Scroll)

### Added
- **Horizontal progress scrollbar & vertical-wheel-to-horizontal scrolling on the provider pills bar** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Replaced `scrollbar-width: none` / hidden webkit scrollbar on `.op-mp-providers` with a slim `4px` Obsidian Prism pill scrollbar (dark & light themes) that brightens on hover/drag so overflow progress is always visible and draggable.
  - Added a `{ passive: false }` `wheel` handler on `.op-mp-providers` that converts vertical mouse-wheel scrolling (`deltaY`) directly into horizontal `scrollLeft` movement with proper `deltaMode` scaling, while keeping trackpad horizontal gestures intact.
  - Added dynamic left/right edge fade cues (`data-scroll-l` / `data-scroll-r`) and auto-`scrollIntoView` when clicking partially visible edge pills.
  - Updated `src/shared/i18n.js` preview notice text to remove the hardcoded `preview.1` string, and added unit + CSS contract regression tests.

## [1.0.0-preview.8] - 2026-12-04 (Persistent Proximity Prism Rim on Click & Typing)

### Fixed
- **Prism Rim no longer vanishes when clicking into or typing inside the composer** (`src/client/features/prism-rim.js`):
  - Removed legacy `pointerdown`, `keydown`, and 600ms auto-clear timers that wiped the composer's iridescent rim as soon as the user clicked the input box or rested the pointer nearby (left over from when ephemeral menus were drawn on the overlay).
  - Now matches upstream Obsidian Prism behavior: stays steadily lit at `0fps` CPU cost while the cursor remains within proximity of the composer, refreshes position smoothly on scroll/resize, and clears cleanly when the pointer moves away, leaves the window, loses focus, or opens the model picker menu.

## [1.0.0-preview.7] - 2026-12-04 (Two-Stage Model Brand Detection for Relay/Proxy Providers)

### Fixed
- **Model identity now takes strict precedence over provider/relay names** (`src/client/features/model-picker.js`):
  - Refactored `detectModelBrand()` into a two-stage matcher: stage 1 inspects the model name & ID exclusively so models hosted under protocol/proxy providers (e.g. `Gemini 4 Neon · Antigravity` under `MAGPIE · ANTHROPIC`, or `DeepSeek` / `MiMo` under `openai-compatible`) always receive their true brand SVG glyph and signature slider theme.
  - Stage 2 falls back to provider aliases only when the model name/ID carries no recognizable family token.
  - Added regression test cases in `test/model-picker.test.mjs`.

## [1.0.0-preview.6] - 2026-12-04 (Neutralize DSH Inner 40px Menu Blur & 120fps Window-Capture Drag)

### Fixed
- **Eliminated hidden 40px Gaussian backdrop blur stall inside DSH `MenuSurface`** (`src/client/styles/model-picker.css`, `src/client/styles/surfaces.css`):
  - DSH's `MenuSurface` renders an inner `<div aria-hidden="true" class="_material_*">` with `backdrop-filter: var(--dsw-menu-backdrop-filter)` (`blur(40px) saturate(150%)`), forcing full-menu GPU readback blurs on every animated slider frame.
  - Neutralized `--dsw-menu-backdrop-filter: none !important` and hid the redundant inner `_material` layer on `[role="menu"][data-op-mp-enhanced="1"]`, eliminating compositor stalls during slider drag and auto-snap.
- **Fixed-width cached Canvas2D painting & zero CSS `clip-path` mask thrashing** (`src/client/features/model-picker.js`):
  - Canvas FX themes now paint at fixed full track width inside a 2D clip rect (`0..filledW`), keeping `washCache` and `getMergeMap` 100% hot with zero horizontal stretching and zero Blink `clip-path` mask reallocations.
- **Window-level capture drag, sign-safe smooth auto-snap & single-instance guard** (`src/client/features/model-picker.js`, `src/client/main.js`, `src/client/features/prism-rim.js`, `src/client/features/smooth-caret.js`):
  - Added capture-phase `window` drag listeners + `lostpointercapture` fallback, fixed overshoot clamp sign check (`v * e > 0`), tuned smooth `MOTION_SNAP` deceleration (`K=20, A=120`), deferred out-of-containment list badge writes during drag, yielded `prism-rim`/`smooth-caret`/`scan()` while menu is open or dragging, and added a `window.__dshObsidianPrismOwner` singleton guard against double-load conflicts on restart.

## [1.0.0-preview.5] - 2026-12-04 (120fps Lockstep Slider Engine & Zero-Jank Auto-Snap)

### Fixed
- **Eliminated drag stutter & auto-snap tearing inside DSH Desktop** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`, `src/client/features/prism-rim.js`):
  - Merged the spring tracker and procedural FX canvas into **one single lockstep `requestAnimationFrame` loop** (eliminating dual-rAF / `setTimeout(46ms)` desync during auto-snap).
  - Eliminated per-frame parent `--p` CSS variable cascade across 30+ child nodes: knob moves directly via pixel `knobSlide.style.transform = translate3d(Xpx, 0, 0)`, fill clips directly via pixel `fill.style.clipPath`, canvas themes skip redundant CSS gradient re-rasterization, and `.op-mp-track` isolates repaints with `contain: layout style paint`.
  - Cached track pixel width/height once on mount/`pointerdown` (zero `clientWidth`/`clientHeight` forced synchronous layout during drag or snap).
  - Deferred `dirAccess.select()` commit until the ~140ms auto-snap glide completes (with synchronous flush on menu close) and skipped rebuilding `.op-mp-list` / `clampMenuAboveTrigger()` on effort-only updates, removing the React/layout freeze right at pointer release.
  - Yielded `prism-rim.js` while the model picker menu is open so background canvas draws never compete with slider dragging.

## [1.0.0-preview.4] - 2026-12-04 (9-Brand Signature Effort Slider Suite + Rainbow Gemini & Xiaomi Glyph)

### Added
- **Full 9-brand signature Reasoning Effort slider system** (`src/client/features/slider-themes.js`, `src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - **Gemini (`gemini`)**: upgraded to an iconic Google 4-color chromatic prism rainbow spectrum (`#4285F4 → #9B72CB → #EA4335 → #FBBC04 → #34A853`), diagonal caustic sheen, twinkling 4-point Gemini stars, chromatic orb rim, and rainbow max-tier card aura.
  - **Claude (`claude`)**: Ultracode 6-row pixel-matrix dithering + `24×30` grip thumb with vertical notch (`|`).
  - **DeepSeek (`deepseek`)**: Abyssal bioluminescence — deep indigo-to-cyan caustic water waves, rising fluorescent micro-bubbles, and glowing cyan-core white orb.
  - **Xiaomi / MiMo (`xiaomi`)**: added Xiaomi brand detection (`MiMo-V2.5`, `MiMo-V2.5-Pro`, `Xiaomi`) + custom Xiaomi SVG glyph + Hyper Orange kinetic speed streaks + orange-dot rounded pill thumb.
  - **Qwen (`qwen`)**: intertwined violet/cyan dual-helix sinusoidal energy ribbons + astral-ring thumb.
  - **OpenAI / GPT (`openai`)**: precision emerald harmonic vertical equalizer bars + dual-notch vernier-caliper thumb (`||`).
  - **Kimi (`kimi`)**: midnight lunar moonlight tide + breathing silver halo + crescent-orb thumb.
  - **GLM / Zhipu (`zcode`)**: diagonal royal-blue crystal facet lattice + beveled diamond-facet prism thumb.
  - **Other / Fallback models (`codex`)**: classic blue-to-violet cosmic starfield with `28×28` pure-white circular orb and 22 flowing stars.

## [1.0.0-preview.3] - 2026-12-04 (Dual-Theme Effort Slider: Gemini/Codex Nebula & Claude Pixel Matrix)

### Added
- **Antigravity-parity dual-theme Reasoning Effort slider** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - **Gemini / DeepSeek / OpenAI / Default (`data-theme="codex"`)**: `28×28` pure-white circular orb, blue-to-violet cosmic nebula gradient, specular sweep beam, and 22 flowing starfield particles accelerating with `playbackRate`.
  - **Claude / Anthropic (`data-theme="claude"`)**: smoothly morphs into a `24×30` rounded-rectangle white grip thumb with vertical center notch, full 6-row Ultracode Pixel-Matrix Dithering canvas (`CLAUDE_DITHER.paint`, dark & light mode LUTs, 1.6s left-to-right sweep-in, multi-frequency horizontal shimmer waves), Claude slate-to-lavender violet palette, and visible crisp tick markers.
  - **Max-tier glowing card aura (`data-max="1"`)** and **value text rise animation (`op-mp-text-rise`)** on effort tier transitions.

## [1.0.0-preview.2] - 2026-12-04 (In-Place Model Picker & Silky Effort Slider Physics)

### Fixed
- **Zero slider style changes / flicker on model switch** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Refactored the unified model panel into a persistent in-place skeleton so switching models or committing effort levels NEVER destroys the slider DOM, never resets the 22 flowing starfield animations, and preserves search focus & list scroll position.
  - Re-hides newly mounted native DSH `模型` / `推理等级` menu rows on every scan, caches per-model efforts against transient empty snapshots, and holds optimistic pending state until the live snapshot confirms it.
  - Fixed a bug where `data-energy` was gated on discrete tier index changes (causing star & nebula animations to stay paused after dragging/clicking from Off/Low to High/Max).
  - Mapped fill & nebula gradients cleanly to the filled width (`background-size: calc(14px + var(--p) * (100% - 28px)) 100%`) while preserving GPU `clip-path` zero-reflow rendering.
- **Refined slider drag & snap tactile feel**:
  - Adopted proven stable critically-damped `MOTION_DRAG` / `MOTION_SNAP` kinematics (`amax / 60 <= 0.5 * vmax`), stray post-release `ev.buttons === 0` guard, live midpoint detent feedback, smooth per-star reveal opacity, Web Animations `playbackRate` speed scaling without rewind, and uninterrupted snap-to-tick glide on release/click/keyboard.

## [1.0.0-preview.1] - 2026-12-04 (Preview Channel Reset)

### Changed
- Switched package version to prerelease preview channel (`1.0.0-preview.1`) during active polish and live DSH Desktop testing; will graduate to formal `1.0.0` once all visual and interactive details are finalized.

## [1.0.12] - 2026-12-04 (Full WebGL2 Optical Physical Water Vial)

### Upgraded
- **Ported full WebGL2 `#version 300 es` optical physical water vial** (`src/client/features/vial-core.js`, adapted under GPL-3.0-only from `RMvdesi/obsidian-prism`):
  - Exact `96×220` borosilicate / dark-obsidian SDF glass capsule with Fresnel air-chamber refraction, dome specular, animated iridescent glass rim, and vertical refraction thread.
  - 3D perspective elliptical meniscus & laser wave blade, capillary wall climb, 3-octave FBM ionized plasma column, weightless drifting micrometer stardust halftone matrix, rising 3D glowing bubbles, falling ionized droplets, and residual wall wetting films.
  - Dynamic right-hand laser graduated token scale ruler (`250k / 500k / 750k` scaled to real DSH `contextWindow`), interactive pointer finger-poke / click droplet splash / drag-to-slosh, hover-slice optical focus ring, automatic 2D high-craft fallback, and clean WebGL2 context teardown on popover close.

## [1.0.11] - 2026-12-04 (Remove Static Composer Rainbow Hairline)

### Fixed
- **Removed always-on rainbow top border on composer** (`src/client/styles/model-picker.css`, `src/client/features/prism-rim.js`): removed the static `[data-composer-card]::before` prismatic gradient hairline so the composer top edge stays clean when the cursor is not hovering near it; tightened pointer-proximity Prism Rim canvas reach (`130px`) and added `mouseleave` / `pointercancel` cleanup so the iridescent rim only appears on active pointer proximity.

## [1.0.10] - 2026-12-04 (Bulletproof 3-Item Footer Intercept & Unified Overview + Potion Vial)

### Improved
- **Window-level capture click interception & 5-level / geometric footer discovery** (`src/client/features/session-telemetry.js`): guarantees clicking ANY of DSH's 3 native bottom status items (`轮/步 · tok/s`, `tok · 缓存命中`, `17%`) reliably opens the single unified **Session Overview + Shallow-Water Potion Vial** popover right above them without DSH's separate mini-popovers competing.

## [1.0.9] - 2026-12-04 (Direct Native Bottom Telemetry Strip Integration)

### Changed
- **Zero extra toolbar pill**: removed the redundant telemetry pill inside `conversation.input.right` and bound our unified Obsidian Prism Context Vial & Session Telemetry popover **directly onto DSH's own bottom 3-item status strip** (`2 轮 7 步 · 307 tok/s | 1.3M tok · 缓存命中 72% | 17%`). Clicking any of those three native items now immediately opens the unified Obsidian Prism smoked-glass popover right above them.

## [1.0.8] - 2026-12-04 (Obsidian Prism Context Vial & Session Telemetry HUD)

### Added
- **Obsidian Prism Context Vial & Session Telemetry HUD** (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`):
  - Injects a compact smoked-glass telemetry pill into DSH's `conversation.input.right` toolbar (mini liquid bar + live context % + throughput / cache hit rate), matching Antigravity Obsidian Prism's inline status bar.
  - Clicking opens a smoked-glass telemetry popover above the composer with two tabs:
    - **Current Context (`当前上下文`)**: 24-node shallow-water physical glass vial (`实体试管` / `极简长条` mode switcher, click & drag-to-slosh), real DSH `contextPressure` & `contextBreakdown` 3-segment stacked bar (`System & Rules` / `Messages` / `Tool Output`) with 85% auto-compact line and interactive hover inspection, one-click `/compact` insert/copy, 4 live KPI cards (Billed Tokens, Cache Hit Rate, Throughput/Turns, Free Window), and Obsidian Prism literary book equivalent.
    - **All Sessions (`全部会话统计`)**: cross-session rollup from DSH `sessions.list` with range filter pills (`全部` / `30天` / `7天` / `今天`), global KPI cards, book equivalent, and clickable top sessions list (`uiWorkspace.openSession`).
- Retired the old standalone floating `#dsh-prism-vial-hud` capsule so it no longer overlaps `dsh-pet`.

## [1.0.7] - 2026-12-04 (In-Place Model Search Bar)

### Added
- **Obsidian Prism Recessed Search Bar** in the unified model selector (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Instant multi-token fuzzy filtering across model names, IDs, providers, and brands (e.g., `v4 flash`, `xiaomi`, `tokenharbor`) with a one-click clear button and empty-state recovery action.
  - Updates `.op-mp-list` strictly in-place so typing never drops `<input>` focus (CJK IME safe) and never resets the Reasoning Effort slider's flowing starfield animations.
  - Keyboard ergonomics: `Enter` selects the first matched model, `ArrowDown` focuses the first row, `Escape` clears non-empty search text (or closes the menu natively when empty), and typing keys never leak to DSH's menu typeahead.

## [1.0.6] - 2026-12-04 (True Circular Effort Knob & Unified Spring Tracking)

### Fixed
- **Fixed squircle/rounded-square slider knob under DSH Desktop** (`src/client/styles/model-picker.css`): DSH Desktop applies a global `* { corner-shape: superellipse(1.5) }` rule in Chromium/Electron, turning `border-radius: 50%` knobs into squircles. Explicitly added `corner-shape: round !important;` to `.op-mp-knob`, `.op-mp-track`, `.op-mp-fill`, `.op-mp-glow`, `.op-mp-star-dot`, `.op-mp-tick`, and `.op-mp-provider-pill`, and matched the `28px` track + `28px` pure-white circular knob ("ball-in-a-tube") geometry of `dsh-codex-effort-slider`.
- **Unified fill + knob spring tracking** (`src/client/features/model-picker.js`): replaced mismatched CSS knob transitions with a single critically-damped rAF spring-follower driving both the GPU fill clip and circular knob on the same `--p` variable, plus 22 continuously flowing starfield particles scaled by energy level.

## [1.0.5] - 2026-12-04 (120fps GPU Effort Slider & Auto-Playing Starfield Nebula)

### Fixed
- **Eliminated slider animation reset & background rebuild thrashing** (`src/client/features/model-picker.js`): memoized panel render signatures and filtered `MutationObserver` to menu-relevant mutations only, preventing background updates (e.g. `dsh-pet` or chat streaming) from tearing down the slider DOM and resetting live CSS animations back to `t=0`.
- **Upgraded Reasoning Effort slider to 120fps GPU-only dragging** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Caches `track.getBoundingClientRect()` once on `pointerdown` (zero layout reads on `pointermove`), coalesces pointer moves per `requestAnimationFrame`, and animates purely with GPU `transform: translate3d(...)`, `clip-path: inset(...)`, and `opacity` (zero `width`/`left` reflows, zero dynamic `box-shadow` re-rasterization, zero `backdrop-filter` drag stall).
  - Upgraded to 16 continuously flowing starfield particles + luminous purple nebula sweep that auto-plays immediately on menu open (never frozen by Windows `prefers-reduced-motion`, pausing only on `Off` tier or explicit Studio `motionLevel: 'off'`).

## [1.0.4] - 2026-12-04 (Model Panel Layout, `dsh-codex-effort-slider` Coexistence & Ghost Rim Fix)

### Fixed
- **Eliminated ghost rainbow lines after menus close** (`src/client/features/prism-rim.js`): scoped the pointer-proximity rim canvas strictly to persistent composer shells (`[data-composer-card]`, `[class*="_seat"]`) with live `isConnected` checks and immediate clear on `pointerdown`/`keydown`/`scroll`, preventing stale menu borders from lingering in mid-air.
- **Fixed model panel cramping and composer overlap** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`): added automatic upward viewport clamping above the trigger button, bounded scrollable model list (`overflow: hidden` outer frame), compact horizontal provider filter pills for multi-provider setups, spacious 34px row padding, and clean trailing dividers.
- **Seamless `dsh-codex-effort-slider` coexistence**: automatically detects `dsh-codex-effort-slider` and yields ownership of the official `推理等级` slider row and trigger effort text color (never duplicating sliders or fighting over trigger styles), while still rendering the built-in glowing slider when `dsh-codex-effort-slider` is not installed.

## [1.0.3] - 2026-12-04 (Obsidian Prism Unified Model Selector)

### Added
- **Unified Obsidian Prism Model Selector & Reasoning Effort Panel** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Transforms DSH's 2-level nested model menu into a single smoked-glass Obsidian Prism popover using DSH's public `ctx.modelDirectories.directoryFor(sessionId)` + `directory.select()` API (loaded via non-blocking Cordis `ctx.inject(...)`, 100% fail-open).
  - Direct flat model list with brand SVG glyphs (DeepSeek, Gemini, Claude, OpenAI, GLM/Zhipu, Qwen, Kimi), colored effort tier tags, frosted selected row with 2px left vertical glowing accent bar, and checkmark.
  - Integrated blue-to-violet glowing Reasoning Effort slider right below in the same panel (smooth local drag preview with single commit on release/keyboard to avoid DSH full-UI re-renders); safely hides only official Model & Effort rows so extra menu items stay intact and `dsh-codex-effort-slider` never double-renders.
  - Collapsed composer model trigger pill receives matching brand SVG glyph + effort color, plus signature subtle prismatic top-edge hairline on `[data-composer-card]`.
  - Toggleable live in Control Studio (`unifiedModelPicker`, default `true`) with lossless restoration on close/disable.

## [1.0.2] - 2026-12-04 (`dsh-pet` Coexistence & Free-Float Mascots)

### Changed
- **Native `dsh-pet` coexistence**: detects [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) via Cordis client service `ctx.get('petApi7340')` (zero network) and auto-yields built-in mascots with zero bounding/constraint boxes.
- **No constraint box**: removed composer-box locking from built-in pixel mascots; defaulted `mascot` to `'off'` (recommended to pair with `dsh-pet`), and made optional built-in pixel mascots freely draggable anywhere on screen with persisted position.

## [1.0.1] - 2026-12-04 (Performance & DSH Visual Polish)

### Performance
- **Eliminated main-thread & GPU lag**:
  - Removed full-screen `filter: blur(36px/44px)` and continuous aura keyframe animations from `#dsh-prism-aura`, replacing them with zero-cost pure multi-stop radial gradients.
  - Restricted `backdrop-filter` glass blur to small popovers/menus (`[role="menu"]`, `[role="listbox"]`) instead of full-screen `[role="dialog"]` modals.
  - Changed `rippleMode` default to `'off'` (matching Obsidian Prism's zero-cost baseline), reduced cell count 5× (`24×30` at `dpr=1`), batched static fill draws into 1 state change, capped active wave rendering at 30fps, and removed `pointermove` wave storms (click-only excitation).
  - Kept `#dsh-prism-rim-overlay` persistent at `dpr=1` (no 32MB GPU texture thrashing on idle), removed `getComputedStyle` from pointer hot paths, and scoped targeting strictly to DSH `[class*="_seat"]` + open menus (max 6 boxes).
  - Converted pixel mascots from a continuous 150ms reflow loop to event-driven idle blinking (~0.25fps when idle) with zero `offsetParent`/`getBoundingClientRect` calls per tick.
  - Removed full `<main>` `textContent` serialization from the liquid vial; now samples at most 32 markdown/article blocks on a 6s timer.

### Visual Polish
- Fixed Light-mode `::highlight(op-stream-f0..f4)` ink colors using theme-adaptive `color-mix(in srgb, var(--op-ink-1) ..., transparent)`.
- Aligned `#dsh-prism-aura` to `z-index: 1` (proven DSH layering without washing out text) and dialed back default aura opacity for crisp contrast.
- Anchored pixel mascots cleanly to DSH's `[class*="_seat"]` composer lip and auto-hid them on non-chat views (Settings/Market).
- Slimmed the shallow-water context vial HUD to a compact `26×48px` optical capsule tucked cleanly at `bottom: 76px; right: 14px` so it never collides with bottom-right controls.
- Scoped Studio composer focus ring strictly to DSH `[class*="_seat"]` (no generic `<form>` shadows) and prevented button transition conflicts with `dsh-motion`.

## [1.0.0] - 2026-12-04 (Phases 3, 4 & 5 Complete)

### Added
- **Phase 3 — Custom Static & Video Wallpaper** (`src/client/features/wallpaper.js`, `src/host/index.js`): local IndexedDB image/video storage (`JPG/PNG/WebP/GIF/AVIF/MP4/WebM`) + optional host `webServer` read-only media route with HTTP `Range` streaming & strict path/symlink guards; opacity, blur, eye-care scrim, and conversation overlay sliders; `0fps` auto-pause on blur/hide and automatic ripple-canvas yielding.
- **Phase 4 — Desktop Pixel Mascots** (`src/client/features/pixel-mascots.js`): composer-docked `16×10` zero-outline pixel companions (`deepy`, `crab` dual, `quad` Deepy+Crab+Cat+Dragon) synced to DSH idle / typing / thinking / sleeping states with interactive click-hop.
- **Phase 4 — Shallow-Water Context Vial** (`src/client/features/liquid-vial.js`): 24-node 1D damped shallow-water physics + damped gravity pendulum + rising micro-bubbles visualizing live DSH context utilization (`128K` / `200K` / `512K` ceiling).
- **Phase 5 — Workbench & Reading Enhancements** (`src/client/features/workbench-enhancer.js`, `src/client/styles/workbench.css`): 5-level `CSS.highlights` ink streaming fade-in (observing `childList` only), collapsible long code blocks (`>= 48` lines), and minimalist Studio composer framing.
- Full Studio drawer controls for all Phase 3–5 settings and comprehensive physics/security/contract test suite (`test/phase3-5-features.test.mjs`).

## [0.2.0] - 2026-12-04 (Phase 2)

### Added
- **Character Matrix Ripple Canvas** (`src/client/features/matrix-ripple.js`): monospace glyph matrix with fractal cloud masking, 2D damped wave PDE propagation on clicks/pointer glides, palette-aware spectral prism colors, and automatic `0fps` idle sleep.
- **Pointer-Proximity Prism Rim Overlay** (`src/client/features/prism-rim.js`): single non-invasive viewport overlay rendering iridescent `1.6px` border highlights on composer containers, dialogs, and menus within pointer proximity with `1.6s` idle shrink.
- **FastDOM Smooth Typing Caret** (`src/client/features/smooth-caret.js`): fluid optical caret glide supporting both `<textarea>` (cached offscreen mirror) and `[contenteditable="true"]` editors with clean blur/dispose restoration.
- **4-Tier Damped-Spring Choreography** (`src/client/features/motion-engine.js`): analytical damped harmonic oscillator (`springLinear` / `SPRING_PRESETS`) with WAAPI driver and delegated tactile press/rebound feedback on interactive controls.
- Phase 2 motion controls inside the Shadow-DOM Prism Optical Studio (`motionLevel`, `rippleMode`, `prismRim`, `smoothCaret`, `springMotion`).
- Dedicated Phase 2 physics & contract test suite (`test/phase2-motion.test.mjs`).

## [0.1.0] - 2026-12-04 (Phase 1)

### Added
- Initial GPL-3.0-only DSH Cordis Web Bundle plugin scaffold (`package.json`, `cordis.patch.yml`, `skin.json`, `icon.svg`, `locale/zh.json`, `locale/en.json`, `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`).
- Zero-dependency deterministic build pipeline (`scripts/build.mjs`) producing root `index.js` and `client.js`.
- Four Obsidian Prism optical themes mapped onto DeepSeek Harness `--dsw-*` design tokens (`obsidian` dark, `warm` dark, `crystal` light, `alabaster` light) with automatic `body[data-ds-dark-theme]` sync.
- Five industrial accent tones (`follow`, `cobalt`, `iris`, `amber`, `mono`), three corner geometry scales (`sharp`, `balanced`, `soft`), chat/code font stacks, code ligatures toggle, smoked glass overlays, CJK reading rhythm, and GPU-composited bottom aura layer (`prism` / `neon`).
- Native `settings.general.item` controls and Shadow-DOM **Prism Optical Studio** drawer (`Ctrl+Alt+O`) with JSON export/import, bilingual `zh-CN`/`en` UI, and instant lossless toggle (`Ctrl+Alt+X`).
- Anti-FOUC host boot style hook via `webserver/index-inject`.
- Automated unit and contract tests (`npm test`).
