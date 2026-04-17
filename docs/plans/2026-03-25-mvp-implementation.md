# Happy Pet MVP 实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 创建一个可在 Mac 桌面运行的数字宠物应用，具有透明窗口、宠物动画、交互、提醒和信息展示功能。

**Architecture:** Electron 主进程管理窗口和系统服务，React 渲染进程负责 UI，PixiJS 处理宠物动画渲染。主进程与渲染进程通过 IPC 通信。

**Tech Stack:** Electron 28+, React 18, TypeScript, Vite, PixiJS 8, electron-store, electron-builder

---

## Task 1: 项目初始化

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `electron/main.ts`
- Create: `electron/preload.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `index.html`

**Step 1: 创建项目目录结构**

```bash
cd /Users/saishen/Desktop/codeDir/happy-pet
mkdir -p electron src assets/pets/{cat,dog,rabbit}
```

**Step 2: 初始化 package.json**

```json
{
  "name": "happy-pet",
  "version": "0.1.0",
  "description": "Mac 桌面数字宠物",
  "main": "dist-electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build && electron-builder",
    "preview": "vite preview",
    "electron:dev": "vite build && electron ."
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "pixi.js": "^8.0.0",
    "electron-store": "^8.1.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "electron": "^28.0.0",
    "electron-builder": "^24.9.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "vite-plugin-electron": "^0.28.0",
    "vite-plugin-electron-renderer": "^0.14.0"
  }
}
```

**Step 3: 安装依赖**

```bash
npm install
```

**Step 4: 创建 TypeScript 配置**

创建 `tsconfig.json`

**Step 5: 创建 Vite 配置**

创建 `vite.config.ts` 配置 Electron + React

**Step 6: 创建 Electron 主进程入口**

创建 `electron/main.ts` - 基础窗口创建

**Step 7: 创建预加载脚本**

创建 `electron/preload.ts` - IPC 桥接

**Step 8: 创建 React 入口**

创建 `src/main.tsx` 和 `src/App.tsx`

**Step 9: 创建 HTML 入口**

创建 `index.html`

**Step 10: 验证项目启动**

```bash
npm run dev
```

Expected: Electron 窗口启动，显示 React 内容

---

## Task 2: 透明无边框窗口

**Files:**
- Modify: `electron/main.ts`
- Create: `src/styles/global.css`

**Step 1: 配置透明窗口**

修改 `electron/main.ts` 中的 BrowserWindow 配置：

```typescript
const mainWindow = new BrowserWindow({
  width: 200,
  height: 200,
  transparent: true,
  frame: false,
  alwaysOnTop: true,
  hasShadow: false,
  resizable: false,
  skipTaskbar: true,
  webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    contextIsolation: true,
    nodeIntegration: false
  }
})

// 设置窗口可穿透点击（透明区域）
mainWindow.setIgnoreMouseEvents(false)
```

**Step 2: 设置 CSS 透明背景**

创建 `src/styles/global.css`:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #root {
  width: 100%;
  height: 100%;
  background: transparent;
  overflow: hidden;
}
```

**Step 3: 验证透明窗口**

```bash
npm run dev
```

Expected: 窗口背景透明，可以看到桌面

---

## Task 3: 窗口拖拽功能

**Files:**
- Modify: `electron/main.ts`
- Modify: `electron/preload.ts`
- Create: `src/hooks/useWindowDrag.ts`

**Step 1: 主进程添加窗口移动 IPC**

在 `electron/main.ts` 添加：

```typescript
import { ipcMain } from 'electron'

ipcMain.on('window-move', (event, { x, y }) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win) {
    const [currentX, currentY] = win.getPosition()
    win.setPosition(currentX + x, currentY + y)
  }
})
```

**Step 2: 预加载脚本暴露 API**

在 `electron/preload.ts`:

```typescript
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  moveWindow: (x: number, y: number) => ipcRenderer.send('window-move', { x, y })
})
```

**Step 3: 创建拖拽 Hook**

创建 `src/hooks/useWindowDrag.ts`

**Step 4: 在 App 中使用拖拽**

**Step 5: 验证拖拽功能**

Expected: 可以通过拖拽移动窗口位置

---

## Task 4: PixiJS 画布集成

**Files:**
- Create: `src/components/PetCanvas.tsx`
- Create: `src/canvas/PetApplication.ts`

**Step 1: 创建 PixiJS 应用类**

创建 `src/canvas/PetApplication.ts`:

```typescript
import { Application } from 'pixi.js'

export class PetApplication {
  public app: Application

  async init(container: HTMLElement) {
    this.app = new Application()
    await this.app.init({
      background: 0x000000,
      backgroundAlpha: 0,
      width: 200,
      height: 200,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    })
    container.appendChild(this.app.canvas)
  }

  destroy() {
    this.app.destroy(true)
  }
}
```

**Step 2: 创建 React 画布组件**

创建 `src/components/PetCanvas.tsx`

**Step 3: 在 App 中使用画布**

**Step 4: 验证画布渲染**

Expected: PixiJS 画布在窗口中正常渲染

---

## Task 5: 宠物精灵与基础动画

**Files:**
- Create: `src/canvas/PetSprite.ts`
- Create: `src/canvas/animations/index.ts`
- Create: `assets/pets/cat/spritesheet.json`
- Create: `assets/pets/cat/spritesheet.png`

**Step 1: 准备宠物素材**

使用 AI 生成或下载日系 Q 版猫咪精灵图，包含：
- idle (待机) - 4 帧
- walk (走动) - 6 帧
- happy (开心) - 4 帧
- sleep (睡觉) - 2 帧
- alert (提醒) - 4 帧

**Step 2: 创建精灵图配置**

创建 `assets/pets/cat/spritesheet.json` 描述动画帧

**Step 3: 创建 PetSprite 类**

创建 `src/canvas/PetSprite.ts` 处理动画播放

**Step 4: 集成到 PetApplication**

**Step 5: 验证动画播放**

Expected: 宠物在窗口中播放待机动画

---

## Task 6: 宠物点击交互

**Files:**
- Modify: `src/canvas/PetSprite.ts`
- Modify: `src/canvas/PetApplication.ts`

**Step 1: 添加点击事件监听**

在 PetSprite 中：

```typescript
this.sprite.eventMode = 'static'
this.sprite.cursor = 'pointer'
this.sprite.on('pointerdown', () => {
  this.playAnimation('happy')
})
```

**Step 2: 动画结束后恢复待机**

**Step 3: 验证点击交互**

Expected: 点击宠物播放开心动画，然后恢复待机

---

## Task 7: 宠物拖拽移动

**Files:**
- Modify: `src/canvas/PetSprite.ts`

**Step 1: 实现精灵拖拽**

添加 pointerdown/pointermove/pointerup 事件

**Step 2: 拖拽时移动窗口**

通过 IPC 调用窗口移动

**Step 3: 验证拖拽**

Expected: 拖拽宠物可以移动整个窗口

---

## Task 8: 系统托盘

**Files:**
- Create: `electron/tray.ts`
- Modify: `electron/main.ts`
- Create: `assets/tray-icon.png`

**Step 1: 创建托盘图标**

准备 16x16 或 22x22 的托盘图标

**Step 2: 创建托盘模块**

创建 `electron/tray.ts`:

```typescript
import { Tray, Menu, nativeImage } from 'electron'

export function createTray(iconPath: string, mainWindow: BrowserWindow) {
  const tray = new Tray(nativeImage.createFromPath(iconPath))
  
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示宠物', click: () => mainWindow.show() },
    { label: '隐藏宠物', click: () => mainWindow.hide() },
    { type: 'separator' },
    { label: '设置', click: () => { /* 打开设置 */ } },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() }
  ])
  
  tray.setContextMenu(contextMenu)
  tray.setToolTip('Happy Pet')
  
  return tray
}
```

**Step 3: 在主进程中创建托盘**

**Step 4: 验证托盘功能**

Expected: 系统托盘显示图标，右键菜单可用

---

## Task 9: 本地配置存储

**Files:**
- Create: `electron/store.ts`
- Create: `src/types/config.ts`

**Step 1: 创建配置类型**

```typescript
// src/types/config.ts
export interface AppConfig {
  pet: {
    type: 'cat' | 'dog' | 'rabbit'
    size: number
  }
  reminders: {
    water: { enabled: boolean; interval: number }
    eye: { enabled: boolean; interval: number }
    stand: { enabled: boolean; interval: number }
  }
  weather: {
    city: string
    apiKey: string
  }
  general: {
    autoStart: boolean
  }
}
```

**Step 2: 创建 Store 模块**

使用 electron-store 封装配置读写

**Step 3: IPC 暴露配置 API**

**Step 4: 验证配置存储**

Expected: 配置可以保存和读取

---

## Task 10: 提醒功能

**Files:**
- Create: `electron/services/reminder.ts`
- Create: `src/components/ReminderBubble.tsx`

**Step 1: 创建提醒服务**

```typescript
// electron/services/reminder.ts
export class ReminderService {
  private timers: Map<string, NodeJS.Timeout> = new Map()
  
  start(type: string, intervalMinutes: number, callback: () => void) {
    this.stop(type)
    const timer = setInterval(callback, intervalMinutes * 60 * 1000)
    this.timers.set(type, timer)
  }
  
  stop(type: string) {
    const timer = this.timers.get(type)
    if (timer) {
      clearInterval(timer)
      this.timers.delete(type)
    }
  }
}
```

**Step 2: 创建提醒气泡组件**

**Step 3: 触发提醒时显示气泡 + 宠物动画**

**Step 4: 验证提醒功能**

Expected: 定时弹出喝水/护眼/久坐提醒

---

## Task 11: 天气显示

**Files:**
- Create: `electron/services/weather.ts`
- Create: `src/components/WeatherBubble.tsx`

**Step 1: 创建天气服务**

调用免费天气 API (如 wttr.in 或和风天气)

**Step 2: 创建天气气泡组件**

**Step 3: 鼠标悬停时显示天气**

**Step 4: 验证天气显示**

Expected: 悬停宠物显示当前天气

---

## Task 12: 日程提醒

**Files:**
- Create: `electron/services/calendar.ts`
- Create: `src/components/ScheduleBubble.tsx`

**Step 1: 读取 macOS 日历**

使用 osascript 或 node-icalendar 读取系统日历

**Step 2: 创建日程气泡组件**

**Step 3: 显示今日日程**

**Step 4: 验证日程显示**

Expected: 可以显示今日日程事件

---

## Task 13: 设置面板

**Files:**
- Create: `src/components/Settings/SettingsPanel.tsx`
- Create: `src/components/Settings/PetSelector.tsx`
- Create: `src/components/Settings/ReminderSettings.tsx`

**Step 1: 创建设置面板容器**

**Step 2: 创建宠物选择器**

**Step 3: 创建提醒设置**

**Step 4: 创建通用设置（开机自启等）**

**Step 5: 验证设置功能**

Expected: 设置面板可以修改各项配置

---

## Task 14: 开机自启动

**Files:**
- Modify: `electron/main.ts`

**Step 1: 配置 auto-launch**

```typescript
import { app } from 'electron'

app.setLoginItemSettings({
  openAtLogin: store.get('general.autoStart', false),
  openAsHidden: true
})
```

**Step 2: 设置面板切换时更新**

**Step 3: 验证开机自启**

Expected: 开启后重启系统，应用自动运行

---

## Task 15: 打包分发

**Files:**
- Create: `electron-builder.yml`
- Update: `package.json` scripts

**Step 1: 创建 electron-builder 配置**

```yaml
appId: com.happypet.app
productName: Happy Pet
directories:
  output: dist
mac:
  category: public.app-category.lifestyle
  icon: assets/icon.icns
  target:
    - dmg
dmg:
  title: Happy Pet
  icon: assets/icon.icns
  contents:
    - x: 130
      y: 220
    - x: 410
      y: 220
      type: link
      path: /Applications
```

**Step 2: 准备应用图标**

创建 icon.icns (Mac 应用图标)

**Step 3: 执行打包**

```bash
npm run build
```

**Step 4: 验证安装包**

Expected: 生成 .dmg 文件，可以安装到 /Applications

---

## 执行选项

计划已完成！你可以选择：

**1. Subagent-Driven (当前会话)** - 我逐个任务执行，每个任务完成后审查

**2. 批量执行 (带检查点)** - 按里程碑批量执行，关键节点暂停确认

推荐对于前端新手选择 **选项 1**，这样可以更好地理解每一步。
