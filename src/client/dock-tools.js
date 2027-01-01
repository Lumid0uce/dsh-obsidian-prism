import { isPrismShortcut, prismBindingIdentity } from '../shared/config-schema.js'
import { createTranslator } from '../shared/i18n.js'

// Metadata only: never mount dormant tabs (some of them access the wallpaper library).
const DOCK_INDEX = {
  appearance: 'lblPalette lblLightPreset lblAccentTone lblThemeGallery lblBorealisGallery lblNativeSkin lblChromeMatch lblPermissionIconTone lblGlassSurfaces lblBubbleStyle lblSpinnerTone lblCornerStyle lblChatFont lblChatFontSize lblChatFontWeight lblCodeFont lblCodeLigatures lblCjkReading lblLanguage',
  wallpaper: 'secWallpaper lblWallpaperEnabled lblWallpaperAdaptiveTint lblWallpaperDirectorMood lblWallpaperBuiltin lblWallpaperFit lblWallpaperHomePlaque lblWallpaperMica lblWallpaperParallax lblWallpaperFilmGrain lblWallpaperOpacity lblWallpaperCohesion lblWallpaperBlur lblWallpaperScrim lblWallpaperConvOverlay weZoneTitle',
  motion: 'lblMotionLevel lblAnimatedIcons lblStreamFade lblConvAura lblRippleMode lblAmbientIntensity lblPrismRim lblPrismRimTone lblSmoothCaret lblSpringMotion lblBatterySaver',
  workbench: 'lblUnifiedModelPicker lblHomeDashboardMode lblOverviewCardMode lblOverviewLayoutPush lblCalmBackgroundJobs lblOverlayScrollbar lblAgHeader lblTitlebarIconBlend lblNavRail lblConvReorder lblContextTools lblInlineDiff lblOmniPreview lblChatFileChips lblSideStage lblCodexFlow lblThinkingFlowStyle lblTodoDisplayMode lblSidePanelVtabs lblPromptEnhancer lblPromptEnhancerMode lblPromptHints turnOutline readingReturn lblCodeFold lblStudioComposer lblComposerDrafts lblContextGuard lblContextGuardThreshold lblTelemetryOrder lblHideTelemetrySpeed lblHideTelemetryLatency lblHideTelemetryCache lblMiddleAutoscroll lblStrictInputFocus lblSingleTildeGuard',
  companions: 'lblVialEnabled lblCapsuleSkin lblVialCeiling lblMascot lblMascotWinter lblMascotHabitat lblMascotCodex masTavernTitle',
  system: 'dockPlace lblStudioPinned lblConflictMode lblCustomCss shortcutPanelLabel shortcutToggleLabel secConfig secAbout lblEnabled btnHotReloadHost',
}
const DOCK_TERMS = {
  lblEnabled: '总开关 主题开关 master switch enable disable',
  lblWallpaperBlur: '壁纸模糊 壁纸 模糊 wallpaper blur',
  lblMascotWinter: '冬季 冬装 圣诞 winter decor',
  lblMascotHabitat: '栖息地 桌宠 habitat',
  lblMascotCodex: '图鉴 羁绊 codex bond',
  masTavernTitle: '酒馆 tavern',
  btnHotReloadHost: '热重载 重载 reload hot reload',
  lblThemeGallery: '画廊 经典 主题 gallery classic obsidian warm crystal alabaster',
  lblBorealisGallery: '极光 陶瓷 陶土 青瓷 丁香 薄荷 深海 borealis ceramic terracotta porcelain lilac mint deep night',
  lblAgHeader: '顶栏 右上角 antigravity topbar header bar',
  lblTitlebarIconBlend: '顶栏 插件 图标 和谐 原色 关闭 柔和 柔和降噪 降噪 单色 纯色 纯色和谐 titlebar topbar header icon blend plugin original off soft subtle mono monochrome',
  lblHomeDashboardMode: '首页 仪表板 热力图 用量 统计 底置 home dashboard heatmap usage hero antigravity',
  lblOverviewLayoutPush: '让路 列宽 拖拽条 居中 概览 width handle push aside layout center',
  lblCalmBackgroundJobs: '后台 命令 任务管理器 弹窗 侧边栏 概览 胶囊 静默 background job task manager sidebar auto open suppress glance',
  lblOverlayScrollbar: '滚动条 悬浮 右侧 scrollbar overlay hover antigravity',
  lblPermissionIconTone: '权限 双色 图标 盾牌 闪电 permission duotone shield bolt',
  lblAnimatedIcons: '动态图标 微动效 悬停 齿轮 复制 animated icons hover spring',
  lblConvReorder: '会话 拖拽 排序 侧栏 置顶 reorder drag sidebar conversation',
  lblNavRail: '左侧 导航 胶囊 点阵 提问大纲 收起步骤 turn rail minimap outline dots',
  lblConvAura: '氛围 光晕 底部 流光 体积光 aura horizon glow ambient semantic',
  lblAmbientIntensity: '光效 强度 亮度 波纹 光晕 ambient intensity brightness aura ripple',
  lblPrismRim: '流光 边框 强度 柔和 灵动 近场 prism rim glow intensity subtle vivid',
  lblPrismRimTone: '光边 色彩 风格 棱镜 虹彩 纯银 银白 玻璃 折射 阵营 模型 prism rim tone palette spectrum silver glass white camp model',
  lblSpinnerTone: '加载 旋转 指示器 呼吸点 思考色调 棱镜 阵营 模型 单色 spinner loading tone indicator dot shimmer prism camp model mono',
  lblChatFontSize: '字号 字体大小 14 15 16 18 阅读 font size large reading',
  lblChatFontWeight: '字重 字体粗细 常规 中等 400 500 font weight normal medium',
  lblChromeMatch: '顶栏 边框 窗口 骨架 协调 chrome titlebar window frame match',
  lblChatFileChips: '文件 徽章 路径 芯片 点击 预览 file chips badge link path open',
  lblSingleTildeGuard: '波浪线 删除线 markdown tilde del strikethrough gfm guard',
  lblWallpaperBuiltin: '内置 程序化 壁纸 黑曜焦散 晴昼百叶 液态云母 procedural world caustics blinds mica',
  lblWallpaperAdaptiveTint: '自适应 取色 配色 主题 oklch apca 视觉 dna adaptive tint palette color scheme',
  lblWallpaperDirectorMood: '导演 气质 自动 画册 专注 沉浸 护字 director mood auto editorial focus immersive',
  lblWallpaperCohesion: '材质 融合度 染色 强度 surface tint cohesion',
  lblWallpaperFit: '缩放 铺满 裁切 完整 fit cover contain',
  lblWallpaperParallax: '视差 指针 纵深 跟随 晃动 parallax depth pointer motion',
  lblWallpaperFilmGrain: '蓝噪 颗粒 胶片 去条带 blue noise film grain banding',
  lblWallpaperHomePlaque: '画廊 铭牌 首页 透视 gallery plaque hero peek',
  weZoneTitle: 'Wallpaper Engine 创意工坊 431960 动态场景 Steam 引擎扩展包 scene dlc 烘焙 参数',
  lblInlineDiff: '非 git 行内 diff 代码高亮 差异 non-git inline diff syntax',
  lblOmniPreview: 'omni 全能 文件 预览 预览台 json csv svg markdown preview workbench',
  lblSideStage: '审查 舞台 放大 diff side stage review',
  lblCodexFlow: 'codexflow 步骤 轨道 聚合 画廊 flow rail gallery',
  lblThinkingFlowStyle: '思考 轨迹 极简 无框 antigravity 过程图片 报错展开 任务清单 thinking flow minimal gallery error checklist',
  lblTodoDisplayMode: '任务清单 todo 步骤 反重力任务 checklist antigravity 内嵌 底部停靠 task',
  lblSidePanelVtabs: '右栏 纵向 垂直 标签 vtabs vertical tabs sash',
  lblPromptHints: '提示 结构 模板 清单 prompt hints checklist scaffold',
  lblPromptEnhancer: '折耳 润色 一键 优化 撤回 ai 模型 流式 上下文 prompt enhancer ear sparkle polish debug architecture',
  lblPromptEnhancerMode: 'ai 提示词 优化 引擎 模型 极速 上下文 api prompt enhancer ai fast stream context model',
  shortcutPanelLabel: '改键 热键 快捷键 按键 面板 rebind keybind hotkey shortcut panel',
  shortcutToggleLabel: '改键 主题切换 rebind hotkey shortcut theme',
  lblContextGuardThreshold: '阈值 75 85 90 压缩 compact threshold',
  lblTelemetryOrder: '统计 排序 顺序 缓存 速度 延迟 cache speed latency sort',
  turnOutline: '导航 跳转 搜索 outline navigation',
  lblHideTelemetryCache: '缓存命中率 cache hit',
  dockPlace: '停靠 宽度 侧边位置 靠右 右侧展开 抽屉 resize position docking drawer',
  lblStudioPinned: '固定 分栏 推开 悬浮 抽屉 pin split overlay push aside',
  secConfig: '导出 导入 备份 重置 import export reset',
}
export function prismSettingIndex(tabs, services) {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  const available = key => {
    if (!services) return true
    if (key === 'btnHotReloadHost') return typeof services.hotReload?.reloadHost === 'function'
    if (key === 'masTavernTitle') return typeof services.mascots?.openTavern === 'function'
    if (key === 'lblMascotCodex') return typeof services.mascots?.openCodex === 'function'
    return true
  }
  return tabs.flatMap(({ id, labelKey }) => DOCK_INDEX[id].split(' ').filter(available).map(key => ({
    key, tab: id, labelKey,
    terms: [zh(key), en(key), zh(labelKey), en(labelKey), DOCK_TERMS[key]].join(' ').toLowerCase(),
  })))
}

export function prismSettingsSearch(index, query) {
  // Treat a glued Chinese tab prefix like the same words separated by spaces.
  const terms = query.trim().toLowerCase().replace(/^(壁纸|动效|外观|桌宠|工作台|系统)(?=\p{Script=Han})/u, '$1 ').split(/\s+/)
  return index.filter(entry => terms.every(term => entry.terms.includes(term)))
}

export function effectivePrismKey(field, raw) {
  const key = prismBindingIdentity(raw)
  if (field !== 'toggleShortcut' || key !== 'ctrl+alt+x' || typeof document === 'undefined') return key
  const html = document.documentElement
  return html?.getAttribute('data-cyrene') === 'on' || html?.getAttribute('data-dsh-prism-ext-theme') === '1'
    ? 'ctrl+alt+shift+x' : key
}

export function prismBindingProblem(field, raw, cfg) {
  if (!isPrismShortcut(raw)) return 'shortcutInvalid'
  const other = field === 'panelShortcut' ? 'toggleShortcut' : 'panelShortcut'
  const value = effectivePrismKey(field, raw)
  if (prismBindingIdentity(value) === prismBindingIdentity(effectivePrismKey(other, cfg[other]))) return 'shortcutConflict'
  if (prismBindingIdentity(raw) === 'ctrl+alt+x' && effectivePrismKey('toggleShortcut', raw) !== 'ctrl+alt+x') return 'shortcutInvalid'
  return ''
}

export function dockPlacement(width, available, height, occupied) {
  const size = Math.min(560, Math.round(width), Math.floor(available * 0.44))
  return occupied || available < 980 || size < 400 || height < 460 ? 0 : size
}
