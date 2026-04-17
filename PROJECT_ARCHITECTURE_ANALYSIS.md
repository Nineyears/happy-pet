# Happy Pet - 项目框架结构全面分析

## 📋 项目概述

**项目名称**: Happy Pet  
**版本**: 0.1.0  
**描述**: Mac 桌面数字宠物 - 陪伴装饰与智能助手  
**许可证**: MIT  
**代码总行数**: ~2,000 行 (src + electron)

---

## 1. 项目类型

### 🖥️ 平台架构
- **主平台**: macOS 桌面应用
- **应用类型**: 
  - **Electron 桌面应用** (主体)
  - **React SPA** (UI 层)
  - **Python 后端** (demo项目中)

### 特点
- 透明背景 Electron 窗口
- 支持窗口拖拽和右键菜单
- 系统托盘集成
- 多宠物支持（切换）
- 健康提醒功能
- 天气显示集成

---

## 2. 技术栈和框架

### 🛠️ 核心技术栈

```
┌─────────────────────────────────────────────┐
│           HAPPY PET TECH STACK              │
├─────────────────────────────────────────────┤
│ Frontend Framework                          │
│ ├─ React 18.2.0          (UI 组件框架)     │
│ ├─ React-DOM 18.2.0      (DOM 渲染)        │
│ ├─ TypeScript 5.3.3      (类型系统)        │
│ └─ Zustand 5.0.12        (状态管理)        │
│                                             │
│ Graphics & Animation                        │
│ ├─ Phaser 4.0.0          (游戏引擎/主动画) │
│ └─ PixiJS 8.17.1         (可选2D渲染)      │
│                                             │
│ Desktop Integration                         │
│ ├─ Electron 28.1.0       (桌面应用框架)    │
│ ├─ Electron-Builder 24.9.1 (打包工具)      │
│ ├─ Electron-Store 8.1.0  (本地持久化)      │
│ └─ Vite-Plugin-Electron  (Vite Electron)   │
│                                             │
│ Build & Dev Tools                           │
│ ├─ Vite 5.0.12           (构建工具)        │
│ ├─ @vitejs/plugin-react  (React 集成)      │
│ ├─ TypeScript TSC        (类型检查)        │
│ └─ Node.js 原生模块      (Electron 支持)   │
└─────────────────────────────────────────────┘
```

### 依赖详情 (package.json)

**生产依赖 (5 个)**:
- electron-store: 8.1.0 → 本地 JSON 数据存储
- phaser: 4.0.0 → 游戏引擎/精灵动画
- pixi.js: 8.17.1 → 高性能 2D 渲染
- react: 18.2.0 → React UI 框架
- react-dom: 18.2.0 → React DOM 接口
- zustand: 5.0.12 → 轻量级状态管理

**开发依赖 (8 个)**:
- @types/react, @types/react-dom → TypeScript 类型
- @vitejs/plugin-react → Vite React 集成
- electron, electron-builder → Electron 桌面应用
- typescript → TypeScript 编译器
- vite → 下一代前端构建工具
- vite-plugin-electron → Electron 支持
- vite-plugin-electron-renderer → Electron 渲染进程

---

## 3. 主要目录结构和文件组织

```
happy-pet/
│
├── 📂 src/                          # 前端源代码 (React/TypeScript)
│   ├── App.tsx                      # 主应用组件 (IPC 监听、宠物交互)
│   ├── main.tsx                     # 应用入口 (路由分发)
│   ├── vite-env.d.ts               # Vite 环境类型定义
│   │
│   ├── 📂 game/                     # 游戏引擎核心
│   │   ├── PetGame.tsx              # Phaser 4 实例挂载组件
│   │   ├── PetScene.ts              # Phaser 场景类 (精灵/动画管理)
│   │   └── petArtist.ts             # 程序化绘制宠物帧 (Canvas 生成)
│   │
│   ├── 📂 canvas/                   # PixiJS 渲染层 (备选方案)
│   │   └── PetCanvas.tsx            # PixiJS 宠物渲染组件
│   │
│   ├── 📂 components/               # React 组件
│   │   ├── MessageBubble.tsx        # 气泡消息组件
│   │   └── MessageBubble.module.css # 气泡样式
│   │
│   ├── 📂 hooks/                    # React Hooks
│   │   ├── useReminder.ts           # 健康提醒定时器 Hook
│   │   ├── useWeather.ts            # 天气获取 Hook (wttr.in API)
│   │   └── useWindowDrag.ts         # 窗口拖拽 Hook
│   │
│   ├── 📂 pages/                    # 页面组件
│   │   └── SettingsPage.tsx         # 设置页面 (宠物选择、提醒配置)
│   │   └── SettingsPage.module.css  # 设置页面样式
│   │
│   ├── 📂 store/                    # 状态管理 (Zustand)
│   │   └── usePetStore.ts           # 全局状态 Store
│   │
│   ├── 📂 types/                    # TypeScript 类型定义
│   │   ├── pet.ts                   # 宠物类型和配置
│   │   └── reminder.ts              # 提醒类型和配置
│   │
│   └── 📂 styles/                   # 全局样式
│       └── global.css               # 全局 CSS 重置
│
├── 📂 electron/                     # Electron 主进程代码
│   ├── main.ts                      # Electron 主进程 (窗口/IPC)
│   ├── preload.ts                   # 预加载脚本 (IPC 暴露)
│   └── tray.ts                      # 系统托盘管理
│
├── 📂 dist/                         # Vite 构建输出 (前端)
│   ├── assets/                      # 静态资源
│   └── index.html                   # 打包后 HTML
│
├── 📂 dist-electron/                # Electron 构建输出
│   ├── main.js                      # 编译后主进程
│   └── preload.js                   # 编译后预加载脚本
│
├── 📂 assets/                       # 项目资源
│   ├── icons/                       # 应用图标
│   └── pets/                        # 宠物资源 (未使用，程序化生成)
│
├── 📂 demo/                         # Star-Office-UI 演示项目
│   └── Star-Office-UI/
│       ├── electron-shell/          # Electron 外壳
│       ├── desktop-pet/             # 桌面宠物实现
│       ├── backend/                 # Python 后端 (Flask/FastAPI)
│       └── frontend/                # React 前端
│
├── 📂 docs/                         # 文档
│   └── plans/                       # 开发计划
│
├── index.html                       # HTML 入口
├── package.json                     # 项目配置
├── package-lock.json                # 依赖锁定
├── tsconfig.json                    # TypeScript 配置
├── tsconfig.node.json               # 构建工具 TS 配置
├── vite.config.ts                   # Vite 构建配置
│
└── 📂 .workbuddy/                   # 工作伙伴配置

```

### 文件统计
- TypeScript/TSX 文件: ~15 个
- CSS/Module CSS 文件: 3 个
- 总代码行数: ~2,000 行
- 核心模块: game, canvas, components, hooks, store, types

---

## 4. 核心功能模块详解

### 🎮 模块 1: 游戏引擎 (game/)

#### 架构流程图
```
PetGame.tsx (React 组件)
    ↓
    ├─ 初始化 Phaser 4 Game 实例
    ├─ 挂载到 DOM
    │
    └─ PetScene (Phaser Scene)
        ├─ preload() → 加载资源
        ├─ create() → 初始化精灵
        └─ update() → 每帧更新
            ├─ 读取 Zustand store
            ├─ 驱动宠物动画
            └─ 处理用户点击
```

#### **PetGame.tsx** (2271 行概览)
- Phaser 4 实例初始化器
- 桥接 React 组件 ↔ Phaser 场景
- 配置项:
  - 宽高: 128x128 px
  - FPS: 15 fps (省电优化)
  - 背景: 透明
  - 音频: 禁用

#### **PetScene.ts** (3705 行概览)
- Phaser Scene 子类
- 职责:
  1. **纹理加载**: `generatePetFrames()` → Canvas 帧 → 精灵表
  2. **动画创建**: 使用 `anims.create()` 注册5种动画状态
  3. **精灵管理**: 创建、更新、交互处理
  4. **播放控制**: `setAnimState()` 切换动画

**动画帧率配置**:
```javascript
{
  idle:   4,      // 待机: 4 fps
  happy:  10,     // 开心: 10 fps
  sleep:  3,      // 睡眠: 3 fps
  remind: 8,      // 提醒: 8 fps
  walk:   6,      // 行走: 6 fps
}
```

**yoyo 动画**: `idle` 和 `sleep` 状态自动往复播放

#### **petArtist.ts** (9239 行概览)
- 程序化宠物帧生成器
- Canvas 2D API 绘制
- 支持 3 种宠物: cat, dog, rabbit

**绘制流程**:
```
makeFrame(type, offsetY, rotation, scale, options)
    ↓
drawPetBase() 绘制主体
    ├─ 耳朵 (type 特定)
    │   ├─ cat: 三角耳
    │   ├─ dog: 下垂椭圆耳
    │   └─ rabbit: 长椭圆耳
    ├─ 身体 (圆形)
    ├─ 眼睛 (黑眼珠 + 高光)
    ├─ 腮红 (半透明圆)
    ├─ 鼻子
    ├─ 嘴巴 (曲线)
    └─ 猫胡须 (cat only)
    ↓
返回 HTMLCanvasElement
    ↓
组合成精灵表 (horizontal strip)
```

**5 种动画帧集**:
- **idle** (4 帧): 上下浮动 (yoyo)
- **happy** (6 帧): 跳跃 + 摇头 + 张嘴 + 腮红
- **sleep** (4 帧): 眯眼 + zzz 闪烁
- **remind** (4 帧): 弹跳 + 张嘴
- **walk** (4 帧): 左右摇摆

**参数化绘制**:
```typescript
makeFrame(
  type: PetType,
  offsetY: number,    // 帧内垂直偏移
  rotDeg: number,     // 旋转角度
  scale: number,      // 缩放比例
  options: {
    squint?: boolean,       // 眯眼 (睡眠)
    zzzAlpha?: number,      // zzz 不透明度
    blushAlpha?: number,    // 腮红不透明度
    mouthOpen?: boolean,    // 张嘴
  }
)
```

**颜色配置**:
```javascript
COLORS = {
  cat:    { body: '#FFA94D', ear: '#FFA94D', ... },
  dog:    { body: '#D2844A', ear: '#A05A2C', ... },
  rabbit: { body: '#F0DADA', ear: '#F0DADA', ... },
}
```

---

### 🎨 模块 2: PixiJS 渲染 (canvas/)

#### **PetCanvas.tsx** (8982 行概览)
- 高性能 2D 渲染层 (备选方案)
- 使用 Graphics API 绘制矢量图
- 支持实时动画 (无 React 重渲染)

**特点**:
- 异步初始化 PixiJS Application
- 内存管理: 销毁时清理资源
- 帧状态管理: 使用 ref 避免闭包过期
- 动画驱动: app.ticker (独立于 React)

**动画类型**:
```javascript
switch (state) {
  case 'idle':   // 轻微上下浮动
  case 'happy':  // 弹跳 + 旋转
  case 'sleep':  // 呼吸效果 (缩放)
  case 'remind': // 向上弹跳
}
```

---

### 💬 模块 3: UI 组件 (components/)

#### **MessageBubble.tsx** + **MessageBubble.module.css**
- 气泡消息显示组件
- 5 秒自动消失
- 支持关闭按钮
- CSS 过渡动画 (0.3s)

**样式特点**:
```css
.bubble {
  position: absolute;
  top: 0;
  left: 50%;               /* 宠物上方居中 */
  border-radius: 14px;
  box-shadow: 0 4px 16px;
  max-width: 190px;
}

.bubble::after {           /* 向下箭头 */
  border-top: 7px solid #ffffff;
}

.bubble.hidden {           /* 隐藏状态 */
  opacity: 0;
  transform: translateY(-8px);
}
```

---

### 🎯 模块 4: React Hooks (hooks/)

#### **useReminder.ts**
- 健康提醒定时器
- 3 种提醒类型: water, eye, stand
- 解耦: 定时器与 React 渲染循环分离

**实现**:
```javascript
useRef<Record<ReminderType, NodeJS.Timeout>>()  // 定时器存储
useRef({ reminders, showBubble, setAnimState }) // store 引用
useEffect() 监听 reminders 变化 → 重建定时器
```

**触发流程**:
```
interval × 60 * 1000 ms
    ↓
showBubble(message, reminderType)
    ↓
setAnimState('remind')
    ↓
2秒后 setAnimState('idle')
```

#### **useWeather.ts**
- 调用 wttr.in 免费 API (无需 KEY)
- 返回 JSON 格式天气数据
- 每 30 分钟自动刷新
- 支持城市名中文

**API 格式**:
```
https://wttr.in/{city}?format=j1&lang=zh
```

**返回信息**:
```
"☀️ 北京 25°C 晴"
```

#### **useWindowDrag.ts**
- Electron 窗口拖拽功能
- 监听 mousedown → 调用 Electron IPC

---

### 📦 模块 5: 状态管理 (store/)

#### **usePetStore.ts** (Zustand)
- 全局应用状态
- ~2243 行

**状态树结构**:
```typescript
interface PetState {
  // 宠物状态
  petType: PetType;          // 'cat' | 'dog' | 'rabbit'
  animState: AnimationState;  // 'idle' | 'happy' | 'sleep' | 'remind' | 'walk'
  
  // UI 状态
  bubble: BubbleMessage | null;
  weatherText: string;
  
  // 提醒配置 (持久化)
  reminders: Record<ReminderType, {
    enabled: boolean;
    interval: number;  // 分钟
  }>;
  
  // Actions
  setPetType(type)
  setAnimState(state)
  showBubble(text, reminderType?)
  clearBubble()
  setReminderSetting(type, setting)
  setWeatherText(text)
}
```

**初始值**:
```javascript
{
  petType: 'cat',
  animState: 'idle',
  bubble: null,
  weatherText: '获取天气中...',
  reminders: {
    water: { enabled: true, interval: 30 },
    eye:   { enabled: true, interval: 20 },
    stand: { enabled: true, interval: 45 },
  }
}
```

---

### ⚙️ 模块 6: 设置页面 (pages/)

#### **SettingsPage.tsx**
- Tab 页面: 宠物选择 | 提醒配置
- 从 electron-store 加载设置
- 支持实时测试提醒
- 保存后通过 IPC 同步

**功能**:
- 宠物选择 (cat/dog/rabbit)
- 提醒启用/禁用切换
- 提醒间隔选择 (1-720 分钟)
- 测试提醒按钮

---

### 🔗 模块 7: 类型系统 (types/)

#### **pet.ts**
```typescript
type PetType = 'cat' | 'dog' | 'rabbit';
type AnimationState = 'idle' | 'happy' | 'sleep' | 'remind' | 'walk';

interface PetConfig {
  type: PetType;
  name: string;
  emoji: string;
  color: string;
}
```

#### **reminder.ts**
```typescript
type ReminderType = 'water' | 'eye' | 'stand';

interface ReminderConfig {
  type: ReminderType;
  name: string;
  emoji: string;
  message: string;
  defaultInterval: number;
  enabled: boolean;
}
```

---

### 🖥️ 模块 8: Electron 主进程 (electron/)

#### **main.ts** (6963 行概览)
- Electron 主进程入口
- 创建主窗口和设置窗口
- IPC 通信处理
- 系统托盘管理
- electron-store 本地持久化

**核心职责**:
1. **窗口管理**
   - 主窗口 (透明背景, 128×198)
   - 设置窗口 (420×540)

2. **IPC 通道** (preload.ts 暴露)
   - `change-pet` → 切换宠物
   - `update-reminders` → 更新提醒设置
   - `trigger-reminder` → 触发测试提醒
   - `save-settings` / `get-settings` → 持久化

3. **右键菜单**
   - 宠物切换 (单选)
   - 打开设置
   - 重置窗口位置
   - 重启应用

4. **系统托盘** (tray.ts)
   - 托盘图标
   - 快速操作菜单

#### **preload.ts** (3234 行概览)
- 预加载脚本
- 安全地暴露 IPC API 到渲染进程
- 避免直接 require('electron')

```typescript
window.electronAPI = {
  onChangePet(callback)
  onUpdateReminders(callback)
  onTriggerReminder(callback)
  showContextMenu()
  saveSettings(settings)
  getSettings()
  changePet(type)
  updateReminders(reminders)
  testReminder(type)
  removeAllListeners(channel)
}
```

#### **tray.ts** (3462 行概览)
- 系统托盘实现
- 托盘菜单
- 快捷操作

---

## 5. 依赖配置详解

### package.json 构建配置
```json
{
  "build": {
    "appId": "com.happypet.app",
    "productName": "Happy Pet",
    "mac": {
      "category": "public.app-category.lifestyle",
      "icon": "assets/icons/icon.icns",
      "target": ["dmg"]
    },
    "dmg": {
      "title": "Happy Pet",
      "contents": [...],
      "icon": "...",
      "background": "..."
    },
    "files": [
      "dist/**/*",
      "dist-electron/**/*",
      "assets/**/*"
    ]
  }
}
```

### Scripts
```json
{
  "dev": "vite",                              // 开发服务器
  "build": "tsc && vite build",              // 构建前端
  "preview": "vite preview",                  // 预览构建
  "package": "npm run build && electron-builder --mac",  // 打包 DMG
  "electron:dev": "vite --mode electron"    // Electron 开发
}
```

### Vite 配置 (vite.config.ts)
- React 插件
- Electron 插件 (main + preload)
- TS 路径别名: `@/*` → `src/*`, `@electron/*` → `electron/*`

### TypeScript 配置 (tsconfig.json)
- 目标: ES2020
- JSX: react-jsx
- 严格模式: 开启
- 路径别名配置

---

## 6. 动画和 UI 相关代码总结

### 🎬 动画系统架构

```
用户点击宠物
    ↓
handlePetClick() in App.tsx
    ↓
showBubble(greeting) → Zustand store
setAnimState('happy')
    ↓
PetGame.tsx 监听 animState
    ↓
PetScene.setAnimState('happy')
    ↓
petArtist.generatePetFrames() 生成帧
    ↓
Phaser anims.create() 注册动画
    ↓
petSprite.play('anim_cat_happy', true)
    ↓
Phaser 驱动 Ticker → 每帧播放帧动画
    ↓
MessageBubble 同时显示 (5秒)
    ↓
2秒后 setAnimState('idle')
    ↓
回到待机
```

### 🎨 UI 层次

```
App (根组件)
├─ onMouseDown → 窗口拖拽
├─ onContextMenu → 右键菜单
│
└─ 布局容器 (flex)
    ├─ MessageBubble (绝对定位, top: 0)
    │   ├─ emoji
    │   ├─ text
    │   └─ close button
    │
    └─ PetGame (128×128 canvas)
        └─ Phaser Scene
            └─ 宠物精灵 (居中)
```

### 色彩系统

**宠物配置**:
| 宠物 | 身体颜色 | 耳朵颜色 | 内耳颜色 | 鼻子颜色 |
|------|---------|---------|---------|---------|
| cat | #FFA94D | #FFA94D | #FFCBA4 | #FFB6C1 |
| dog | #D2844A | #A05A2C | #C07840 | #444 |
| rabbit | #F0DADA | #F0DADA | #F4ACAC | #FFB6C1 |

**提醒颜色**:
- water: 💧 蓝色
- eye: 👀 绿色
- stand: 🧘 紫色

**气泡样式**:
```css
background: #ffffff;
box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
border-radius: 14px;
```

### 动画参数

**宠物物理参数** (petArtist.ts):
```javascript
const FRAME_SIZE = 128;          // 帧尺寸
const r = FRAME_SIZE * 0.36;     // 宠物半径 ~46px

// 身体部位偏移
earOffset = r * 0.28;            // 耳朵水平偏移
eyeOff = r * 0.3;                // 眼睛水平偏移
eyeR = r * 0.14;                 // 眼睛半径
```

**帧动画速度** (PetScene.ts):
```javascript
ANIM_FRAME_RATE = {
  idle:   4,      // 0.25s 一轮循环
  happy:  10,     // 0.6s 一轮循环
  sleep:  3,      // 1.33s 一轮循环
  remind: 8,      // 0.5s 一轮循环
  walk:   6,      // 0.67s 一轮循环
}
```

**MessageBubble 过渡** (CSS):
```css
transition: opacity 0.3s ease, transform 0.3s ease;
```

**应用生命周期动画**:
- 显示: opacity 0 → 1, transform translateY(-8px) → 0
- 隐藏: 反向, 300ms 后销毁

---

## 📊 项目统计

### 代码分布
```
src/
├── game/          ~3705 行   (PetScene + petArtist)
├── canvas/        ~8982 行   (PixiJS 备选)
├── store/         ~2243 行   (Zustand store)
├── hooks/         ~6933 行   (useReminder + useWeather + useWindowDrag)
├── components/    ~1371 行   (MessageBubble)
├── pages/         ~2000 行   (SettingsPage)
├── types/         ~100 行    (类型定义)
└── styles/        ~245 行    (全局 CSS)

electron/
├── main.ts        ~6963 行
├── preload.ts     ~3234 行
└── tray.ts        ~3462 行

总计: ~2000 行 (src + electron 主要代码)
```

### 依赖数量
- 生产依赖: 6 个
- 开发依赖: 8 个
- 总共: 14 个 npm 包

### 支持的宠物
- cat (小橘猫)
- dog (柴犬)
- rabbit (垂耳兔)

### 支持的动画状态
- idle (待机)
- happy (开心)
- sleep (睡眠)
- remind (提醒)
- walk (行走)

### 支持的提醒类型
- water (喝水, 💧)
- eye (护眼, 👀)
- stand (久坐, 🧘)

---

## 🏗️ 架构特点

### ✅ 设计优势
1. **组件化**: React 组件 + Phaser 场景分离
2. **状态管理**: Zustand 轻量级, 高效
3. **动画优化**: Phaser 专业游戏引擎, 15fps 省电
4. **程序化绘制**: 无需外部资源, Canvas 2D API 生成
5. **IPC 分离**: preload 脚本安全暴露 API
6. **持久化**: electron-store JSON 本地存储
7. **渲染优化**: ref 管理避免闭包, 定时器独立于 React

### ⚠️ 待优化方向
1. PixiJS 模块未充分利用 (canvas/ 备选方案)
2. 宠物切换时纹理重新创建 (可优化为缓存)
3. 缺少错误处理 (网络、IPC 超时)
4. 天气 API 无备选方案 (网络失败时)
5. 提醒间隔最小 1 分钟 (不支持秒级)

---

## 🎯 入口流程

```
1. npm run dev
   ↓
2. Vite 启动 React 开发服务器 (localhost:5173)
   同时启动 Electron 开发模式
   ↓
3. Electron main.ts 创建窗口
   ↓
4. 加载 index.html
   ↓
5. preload.ts 预加载 electronAPI
   ↓
6. main.tsx 路由:
   window.location.hash === '#/settings' 
   ? SettingsPage 
   : App
   ↓
7. App.tsx 挂载:
   - useReminder() 启动定时器
   - useWeather() 获取天气
   - useWindowDrag() 启用拖拽
   - PetGame 初始化 Phaser
   ↓
8. PetGame → PetScene → petArtist.generatePetFrames()
   ↓
9. Phaser Ticker 驱动宠物精灵动画
   ↓
10. 用户交互:
    - 点击宠物 → handlePetClick()
    - 右键 → createContextMenu()
    - 拖拽 → useWindowDrag()
```

---

## 📱 项目规模

- **小型项目**: 代码量 ~2000 行
- **核心功能**: 3-5 个
- **技术栈**: 现代化 (React 18, Phaser 4, Vite 5)
- **维护难度**: 低 (类型安全, 模块清晰)
- **扩展性**: 高 (模块化设计)

---

## 🔌 外部集成

### API
- **wttr.in**: 免费天气 API (无需认证)

### 存储
- **electron-store**: 本地 JSON 持久化

### 系统
- **macOS**: Dock, 菜单栏, 系统托盘
- **Electron IPC**: 主进程 ↔ 渲染进程通信

---

## 📝 总结

**Happy Pet** 是一个精致的 macOS 桌面宠物应用，技术栈现代化，架构清晰：

✅ **强项**: 
- 优雅的动画系统 (Phaser 4)
- 程序化宠物绘制 (无需美术资源)
- 健康提醒功能实用
- Electron 集成完善

⚙️ **可改进**:
- 添加数据备份/云同步
- 宠物交互增强 (跳跃、转身)
- 支持自定义提醒
- 性能监控

🚀 **扩展方向**:
- 跨平台支持 (Windows, Linux)
- 宠物养成系统 (等级、经验)
- 社交分享功能
- AI 智能对话

