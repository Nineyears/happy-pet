# Happy Pet - 架构关系图

## 1. 整体系统架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          HAPPY PET 系统架构                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│                         macOS 桌面环境                                   │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    Electron 主进程 (Node.js)                     │  │
│  │                                                                   │  │
│  │  ┌────────────┐  ┌──────────────┐  ┌──────────┐                │  │
│  │  │ Main.ts    │  │ Tray.ts      │  │ IPC Hub  │                │  │
│  │  │            │  │              │  │          │                │  │
│  │  │ 窗口管理   │  │ 系统托盘     │  │ 通信枢纽 │                │  │
│  │  │ 设置窗口   │  │ 快捷菜单     │  │          │                │  │
│  │  │ 右键菜单   │  │ 状态控制     │  │          │                │  │
│  │  └────────────┘  └──────────────┘  └────┬─────┘                │  │
│  │                                          │                      │  │
│  │  ┌─────────────────────────────────────┴──┐                    │  │
│  │  │ electron-store (本地 JSON 存储)        │                    │  │
│  │  │ - currentPet, reminders, windowPos    │                    │  │
│  │  └──────────────────────────────────────────┘                  │  │
│  └──────┬───────────────────────────────────────────────────────────┘  │
│         │  IPC 通道 (preload.ts 暴露)                                   │
│         │                                                               │
│  ┌──────▼───────────────────────────────────────────────────────────┐  │
│  │       Electron 渲染进程 (Chromium/React)                          │  │
│  │                                                                   │  │
│  │    ┌─────────────────────────────────────────────────────────┐  │  │
│  │    │ index.html (透明背景 128×198)                          │  │  │
│  │    └─────────────────────────────────────────────────────────┘  │  │
│  │                           │                                      │  │
│  │    ┌──────────────────────▼────────────────────────────────┐   │  │
│  │    │  App.tsx (主应用组件)                                │   │  │
│  │    │  - IPC 事件监听                                      │   │  │
│  │    │  - 右键菜单处理                                      │   │  │
│  │    │  - 点击交互                                          │   │  │
│  │    └──────────────────────┬──────────────────────────────┘   │  │
│  │                           │                                    │  │
│  │    ┌──────────────────────┴──────────────────────────────┐    │  │
│  │    │  Zustand Store (usePetStore)                        │    │  │
│  │    │  - petType, animState                               │    │  │
│  │    │  - bubble, weatherText                              │    │  │
│  │    │  - reminders 配置                                   │    │  │
│  │    └──────────────────────┬──────────────────────────────┘    │  │
│  │                           │                                    │  │
│  │    ┌──────────────────────┴──────────────────────────────┐    │  │
│  │    │  React Hooks                                        │    │  │
│  │    │  ├─ useReminder() → 定时器                          │    │  │
│  │    │  ├─ useWeather() → wttr.in API                      │    │  │
│  │    │  └─ useWindowDrag() → 拖拽                          │    │  │
│  │    └──────────────────────┬──────────────────────────────┘    │  │
│  │                           │                                    │  │
│  │    ┌──────────────────────┴──────────────────────────────┐    │  │
│  │    │  组件层 (React)                                    │    │  │
│  │    │  ├─ MessageBubble (气泡)                           │    │  │
│  │    │  ├─ PetGame (Phaser 挂载)                          │    │  │
│  │    │  └─ SettingsPage (设置页)                          │    │  │
│  │    └──────────────────────┬──────────────────────────────┘    │  │
│  │                           │                                    │  │
│  │    ┌──────────────────────▼──────────────────────────────┐    │  │
│  │    │  游戏引擎层 (Phaser 4)                             │    │  │
│  │    │  ┌────────────────────────────────────────────┐    │    │  │
│  │    │  │ PetGame.tsx                                │    │    │  │
│  │    │  │ - 初始化 Phaser Game 实例                 │    │    │  │
│  │    │  │ - 同步 animState 到 PetScene             │    │    │  │
│  │    │  └────────┬─────────────────────────────────┘    │    │  │
│  │    │           │                                       │    │  │
│  │    │  ┌────────▼─────────────────────────────────┐    │    │  │
│  │    │  │ PetScene.ts (Phaser Scene)               │    │    │  │
│  │    │  │ - 精灵管理                               │    │    │  │
│  │    │  │ - 动画播放                               │    │    │  │
│  │    │  │ - 交互处理                               │    │    │  │
│  │    │  └────────┬─────────────────────────────────┘    │    │  │
│  │    │           │                                       │    │  │
│  │    │  ┌────────▼─────────────────────────────────┐    │    │  │
│  │    │  │ petArtist.ts (程序化绘制)                │    │    │  │
│  │    │  │ - generatePetFrames()                    │    │    │  │
│  │    │  │ - Canvas 2D 绘制                         │    │    │  │
│  │    │  │ - 3种宠物 × 5种动画 = 15帧集            │    │    │  │
│  │    │  └────────────────────────────────────────┘    │    │  │
│  │    └──────────────────────────────────────────────────┘    │  │
│  │                                                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 数据流

### 2.1 启动流程
```
npm run dev
    ↓
Vite dev server (React hot reload)
+
Electron dev mode (Phaser entry)
    ↓
electron/main.ts 执行
    ├─ new BrowserWindow({ transparent: true })
    ├─ loadURL('file:///.../index.html')
    └─ preload.ts 加载 electronAPI
    ↓
src/index.html 加载
    ↓
src/main.tsx 渲染:
    - 根据 hash 路由分发
    - App | SettingsPage
    ↓
App.tsx 挂载
    ├─ useReminder() 启动
    ├─ useWeather() 获取天气
    ├─ useWindowDrag() 启用拖拽
    └─ PetGame 初始化 Phaser
    ↓
PetGame.tsx 执行
    └─ new Game(config) → PetScene
    ↓
PetScene.create()
    └─ generatePetFrames() 生成 Canvas 帧
    └─ addSpriteSheet() 创建精灵表
    └─ anims.create() 注册动画
    ↓
Phaser Ticker 驱动
    └─ 每帧播放宠物精灵动画
    ↓
✅ 应用就绪
```

### 2.2 用户交互流程
```
用户鼠标点击宠物
    ↓
petSprite.on('pointerdown') 触发
    ↓
onClickPet() 回调
    ↓
App.tsx handlePetClick()
    ├─ showBubble(greeting) → Zustand
    ├─ setAnimState('happy') → Zustand
    └─ setTimeout(() => setAnimState('idle'), 2000)
    ↓
PetGame 监听 animState 变化
    ↓
PetScene.setAnimState('happy')
    ↓
petSprite.play('anim_cat_happy', true)
    ↓
Phaser 播放 happy 动画 (10fps, 6帧, 0.6秒循环)
    ↓
MessageBubble 组件同时显示
    ├─ opacity: 0 → 1 (300ms)
    ├─ transform: translateY(-8px) → 0
    └─ 5秒后自动隐藏
    ↓
2秒后 setAnimState('idle')
    ↓
回到待机动画
```

### 2.3 提醒系统流程
```
useReminder() Hook 初始化
    ↓
监听 reminders store 变化
    ↓
为每种提醒建立 setInterval
    ├─ water: 30分钟
    ├─ eye: 20分钟
    └─ stand: 45分钟
    ↓
定时器触发
    ├─ showBubble(message, type)
    ├─ setAnimState('remind')
    └─ setInterval(() => setAnimState('idle'), 2000)
    ↓
PetScene 播放 remind 动画
    ↓
MessageBubble 显示气泡
    └─ 5秒后自动消失
```

### 2.4 设置同步流程
```
SettingsPage 修改配置
    ↓
setCurrentPet(type)
setReminders(newConfig)
    ↓
点击"保存"
    ↓
eAPI().saveSettings({ currentPet, reminders })
    ↓
Electron main.ts 接收 IPC
    ↓
electron-store.set()
    ↓
eAPI().changePet(type)
eAPI().updateReminders(reminders)
    ↓
App.tsx 监听 IPC 事件
    ├─ setPetType(type)
    └─ setReminderSetting(type, setting)
    ↓
PetScene 加载新宠物帧
重建提醒定时器
```

---

## 3. 模块依赖关系

```
                          types/
                        ↙     ↘
                   pet.ts   reminder.ts
                      ↑           ↑
                      │           │
    ┌─────────────────┼───────────┼──────────────┐
    │                 │           │              │
    ▼                 ▼           ▼              ▼
 usePetStore    useReminder   useWeather   useWindowDrag
    ↑                 ↑           ↑              ↑
    │                 │           │              │
    └─────────────────┴───────────┴──────────────┘
                      │
                      ▼
                   App.tsx
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
 MessageBubble   PetGame        IPC API
        │             │             │
        │             ▼             │
        │         PetScene          │
        │             │             │
        │             ▼             │
        │         petArtist         │
        │             │             │
        └─────────────┴─────────────┘
                      │
                      ▼
            SettingsPage (hash分支)
                      │
                      ▼
                  electron/
                  main.ts, preload.ts, tray.ts
```

---

## 4. 文件级依赖关系

```
electron/
├── main.ts (Electron 主进程入口)
│   ├── require('electron') {BrowserWindow, ipcMain, Menu...}
│   ├── require('electron-store')
│   └── import { createTray } from './tray'
│       └── tray.ts (托盘实现)
│
├── preload.ts (预加载脚本)
│   └── contextBridge.exposeInMainWorld('electronAPI', {...})
│
└── 桥接 ↔ src/main.tsx
         └─ index.html 加载
            └─ src/main.tsx (React 入口)
               └─ window.location.hash 路由
                  ├─ '#/settings' → SettingsPage.tsx
                  │   └── import { SettingsPage }
                  │       └── require('src/pages/SettingsPage.tsx')
                  │
                  └─ App.tsx (默认)
                     ├── import { PetGame } from './game/PetGame'
                     ├── import { MessageBubble } from './components/MessageBubble'
                     ├── import { useReminder } from './hooks/useReminder'
                     ├── import { useWeather } from './hooks/useWeather'
                     ├── import { useWindowDrag } from './hooks/useWindowDrag'
                     ├── import { usePetStore } from './store/usePetStore'
                     └── import { PetType, ReminderType } from './types/*'
                         ├── game/PetGame.tsx
                         │   ├── import { Game, CANVAS } from 'phaser'
                         │   ├── import { PetScene } from './PetScene'
                         │   ├── import { usePetStore } from '../store/usePetStore'
                         │   └── import { FRAME_SIZE } from './petArtist'
                         │       └── game/PetScene.ts
                         │           ├── import { Scene, GameObjects } from 'phaser'
                         │           ├── import { generatePetFrames } from './petArtist'
                         │           └── import { PetType, AnimationState } from '../types/pet'
                         │               └── game/petArtist.ts
                         │                   ├── import { PetType } from '../types/pet'
                         │                   └── Canvas 2D API (原生)
                         │
                         ├── components/MessageBubble.tsx
                         │   ├── import { usePetStore } from '../store/usePetStore'
                         │   ├── import { REMINDER_CONFIGS } from '../types/reminder'
                         │   └── import styles from './MessageBubble.module.css'
                         │
                         ├── hooks/useReminder.ts
                         │   ├── import { usePetStore } from '../store/usePetStore'
                         │   └── import { ReminderType } from '../types/reminder'
                         │
                         ├── hooks/useWeather.ts
                         │   ├── import { usePetStore } from '../store/usePetStore'
                         │   └── fetch('https://wttr.in/...')
                         │
                         ├── hooks/useWindowDrag.ts
                         │   └── window.electronAPI.*(IPC 通信)
                         │
                         ├── store/usePetStore.ts (Zustand)
                         │   ├── import { create } from 'zustand'
                         │   ├── import { PetType, AnimationState } from '../types/pet'
                         │   └── import { ReminderType } from '../types/reminder'
                         │
                         └── types/
                             ├── pet.ts (PetType, AnimationState, PetConfig)
                             └── reminder.ts (ReminderType, ReminderConfig)
```

---

## 5. 状态变化图

```
Zustand Store (usePetStore)
│
├─ petType: 'cat' | 'dog' | 'rabbit'
│  ├─ setPetType(type)
│  │  ├─ UI 触发: SettingsPage 选择
│  │  ├─ IPC 触发: main.ts change-pet
│  │  └─ PetScene 加载新宠物帧
│  │
│  └─ 关联: PetGame 同步 → PetScene.setPetType()
│
├─ animState: 'idle' | 'happy' | 'sleep' | 'remind' | 'walk'
│  ├─ setAnimState(state)
│  │  ├─ 用户点击: handlePetClick() → 'happy' → 'idle'
│  │  ├─ 提醒触发: useReminder() → 'remind' → 'idle'
│  │  └─ 天气更新: setAnimState() 配合显示天气
│  │
│  └─ 关联: PetGame 同步 → PetScene.setAnimState()
│                          → petSprite.play(animKey)
│
├─ bubble: { id, text, reminderType }
│  ├─ showBubble(text, reminderType)
│  │  ├─ 用户点击: handlePetClick() 显示问候
│  │  ├─ 提醒触发: useReminder() 显示提醒消息
│  │  └─ IPC 触发: trigger-reminder 测试
│  │
│  ├─ clearBubble()
│  │  └─ MessageBubble 5秒自动隐藏
│  │
│  └─ 关联: MessageBubble 组件渲染显示
│
├─ weatherText: string
│  ├─ setWeatherText(text)
│  │  ├─ useWeather() 周期获取 (30分钟)
│  │  └─ 失败时: '🌡️ 天气获取失败'
│  │
│  └─ 关联: handlePetClick() 问候消息包含天气
│
└─ reminders: { water, eye, stand } 配置
   ├─ setReminderSetting(type, setting)
   │  ├─ SettingsPage 修改配置
   │  ├─ electron-store 持久化
   │  └─ useReminder() 重建定时器
   │
   └─ 关联: useReminder() 读取配置 → setInterval()
```

---

## 6. 事件流

```
用户事件
├─ 鼠标点击
│  └─ petSprite.on('pointerdown')
│     ├─ showBubble(greeting)
│     ├─ setAnimState('happy')
│     └─ setTimeout(setAnimState('idle'), 2000)
│
├─ 右键点击
│  └─ App handleContextMenu()
│     └─ eAPI().showContextMenu()
│        └─ main.ts createContextMenu()
│           ├─ 宠物选择
│           ├─ 打开设置
│           └─ 重启应用
│
├─ 拖拽窗口
│  └─ App onMouseDown()
│     └─ useWindowDrag() → eAPI().dragWindow()
│
└─ 网络事件
   ├─ useWeather() 天气获取
   │  └─ fetch('https://wttr.in/...?format=j1')
   │     ├─ 成功 → setWeatherText(formatted)
   │     └─ 失败 → setWeatherText('获取失败')
   │
   └─ SettingsPage 保存设置
      └─ eAPI().saveSettings()
         └─ main.ts electron-store.set()

定时事件
├─ useReminder() 定时检查
│  └─ setInterval(callback, interval * 60 * 1000)
│     ├─ showBubble(reminderMsg, type)
│     └─ setAnimState('remind') → 'idle'
│
└─ useWeather() 定时刷新
   └─ setInterval(fetchWeather, 30 * 60 * 1000)
      └─ setWeatherText()

IPC 事件
├─ change-pet (main → renderer)
│  └─ setPetType(type)
│
├─ update-reminders (main → renderer)
│  └─ setReminderSetting(type, setting)
│
├─ trigger-reminder (main → renderer, 测试)
│  └─ showBubble(msg)
│
├─ showContextMenu (renderer → main)
│  └─ createContextMenu()
│
├─ saveSettings (renderer → main)
│  └─ electron-store.set()
│
├─ getSettings (renderer → main)
│  └─ return electron-store.get()
│
└─ testReminder (renderer → main)
   └─ send('trigger-reminder')
```

---

## 7. Phaser 动画系统

```
petArtist.generatePetFrames(type)
    │
    └─ 生成 5 种动画帧集
       │
       ├─ idle: [4 帧]
       │  └─ makeFrame(type, offsetY)
       │     ├─ y-2, y0, y2, y0 (上下浮动)
       │     └─ yoyo 循环播放
       │
       ├─ happy: [6 帧]
       │  └─ makeFrame(type, offsetY, rotDeg, scale, {blushAlpha, mouthOpen})
       │     ├─ 跳跃动画 (offsetY: -8 到 -12)
       │     ├─ 摇头动画 (rotDeg: -8 到 8)
       │     ├─ 张嘴动画 (mouthOpen: true)
       │     └─ 腮红增加 (blushAlpha: 0.7 → 0.4)
       │
       ├─ sleep: [4 帧]
       │  └─ makeFrame(type, 2, 0, 1.0~1.01, {squint: true, zzzAlpha: 0~0.9})
       │     ├─ 眯眼动画 (squint: true)
       │     ├─ zzz 闪烁 (zzzAlpha 不透明度变化)
       │     └─ 微弱缩放 (scale: 1.0 ~ 1.01)
       │
       ├─ remind: [4 帧]
       │  └─ makeFrame(type, offsetY: 0~-10, scale: 1.0~1.05, {mouthOpen: true})
       │     ├─ 弹跳动画
       │     ├─ 张嘴提醒
       │     └─ 缩放变化
       │
       └─ walk: [4 帧]
          └─ makeFrame(type, offsetY: 0~-2, rotDeg: -6~6)
             ├─ 左右摇摆 (rotDeg 变化)
             └─ 轻微上下 (offsetY 变化)

↓

PetScene 注册动画
├─ this.textures.addSpriteSheet(sheetKey, sheetCanvas, {
│  frameWidth: 128, frameHeight: 128
│})
│
└─ this.anims.create({
   key: animKey,
   frames: generateFrameNumbers(sheetKey, {...}),
   frameRate: ANIM_FRAME_RATE[state],
   repeat: -1,
   yoyo: state === 'idle' || state === 'sleep'
})

↓

PetScene 播放动画
└─ petSprite.play(animKey, true)
   └─ Phaser Ticker (15 fps)
      └─ 驱动精灵逐帧播放
```

---

## 8. 渲染管线

```
用户输入
    ↓
React 事件处理
    ├─ onClick, onMouseDown, onContextMenu
    └─ 更新 Zustand Store
    ↓
Store 订阅触发
    ├─ usePetGame 中 useEffect
    ├─ PetGame.tsx 监听 petType, animState
    └─ 调用 PetScene 方法
    ↓
PetScene 状态更新
    ├─ _loadAndBuildPet(type) 加载纹理
    ├─ _playAnim(type, state) 播放动画
    └─ 修改 petSprite 状态
    ↓
Phaser Ticker 循环
    └─ 15 fps (Canvas 绘制)
       ├─ 读取精灵状态
       ├─ 计算当前帧
       ├─ 绘制到 canvas
       └─ 输出到屏幕
    ↓
同时: React 组件重渲染
    ├─ MessageBubble CSS 动画
    │  └─ opacity 过渡 (0.3s)
    │
    └─ App 层级更新
       └─ 响应 IPC 事件

↓ (同步)

屏幕显示
├─ Phaser canvas (宠物精灵)
├─ React DOM (气泡消息)
└─ CSS 样式 (过渡效果)
```

---

## 总结

- **前端**: React 18 + Zustand + Phaser 4
- **桌面**: Electron 28 + Vite 5
- **存储**: electron-store (JSON)
- **外部**: wttr.in 天气 API
- **编程语言**: TypeScript (ES2020)
- **代码行数**: ~2000 行
- **支持宠物**: 3 种 (cat, dog, rabbit)
- **支持动画**: 5 种 (idle, happy, sleep, remind, walk)
- **支持提醒**: 3 种 (water, eye, stand)

