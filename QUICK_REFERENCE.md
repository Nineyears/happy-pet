# Happy Pet - 快速参考指南

## 📱 项目信息速查

| 项目 | 描述 |
|------|------|
| 名称 | Happy Pet |
| 版本 | 0.1.0 |
| 平台 | macOS 桌面应用 |
| 类型 | Electron + React + Phaser |
| 代码行数 | ~2,000 行 |
| 依赖数 | 14 个 npm 包 |

---

## 🗂️ 文件导航

### 核心文件位置
```
src/
├── App.tsx                    ← 主应用入口
├── main.tsx                   ← React 路由分发
├── game/
│   ├── PetGame.tsx           ← Phaser 实例挂载
│   ├── PetScene.ts           ← 动画播放控制
│   └── petArtist.ts          ← 宠物绘制 (★ 大文件)
├── components/
│   └── MessageBubble.tsx      ← 气泡消息组件
├── hooks/
│   ├── useReminder.ts        ← 定时提醒
│   ├── useWeather.ts         ← 天气获取
│   └── useWindowDrag.ts      ← 窗口拖拽
├── store/
│   └── usePetStore.ts        ← 全局状态
├── types/
│   ├── pet.ts                ← 宠物类型定义
│   └── reminder.ts           ← 提醒类型定义
└── pages/
    └── SettingsPage.tsx      ← 设置页面

electron/
├── main.ts                    ← 主进程 (★ 大文件)
├── preload.ts                ← IPC API 暴露 (★ 大文件)
└── tray.ts                    ← 托盘管理 (★ 大文件)
```

---

## 🎮 快速操作

### 启动开发环境
```bash
# 安装依赖
npm install

# 启动开发服务器 + Electron
npm run dev

# 或单独启动 Electron 开发模式
npm run electron:dev
```

### 构建打包
```bash
# 构建前端
npm run build

# 预览构建结果
npm run preview

# 打包 macOS DMG
npm run package
```

---

## 🎨 动画参数快速查

### 宠物类型
```javascript
'cat'     // 小橘猫
'dog'     // 柴犬
'rabbit'  // 垂耳兔
```

### 动画状态
```javascript
'idle'    // 待机 (4 fps, 上下浮动)
'happy'   // 开心 (10 fps, 跳跃+摇头)
'sleep'   // 睡眠 (3 fps, 眯眼+zzz)
'remind'  // 提醒 (8 fps, 弹跳)
'walk'    // 行走 (6 fps, 摇摆)
```

### 提醒类型
```javascript
'water'   // 喝水 (💧)
'eye'     // 护眼 (👀)
'stand'   // 久坐 (🧘)
```

---

## 📊 状态树 (Zustand Store)

```javascript
// 完整状态结构
{
  // 宠物状态
  petType: 'cat',                    // 当前宠物
  animState: 'idle',                 // 当前动画
  
  // UI 状态
  bubble: {                          // 气泡消息 (null 为空)
    id: 1,
    text: '你好呀，主人！🎉',
    reminderType: 'water'            // 可选
  },
  weatherText: '☀️ 北京 25°C 晴',
  
  // 提醒配置
  reminders: {
    water: { enabled: true, interval: 30 },
    eye:   { enabled: true, interval: 20 },
    stand: { enabled: true, interval: 45 },
  },
  
  // 操作函数
  setPetType(type)
  setAnimState(state)
  showBubble(text, reminderType?)
  clearBubble()
  setReminderSetting(type, setting)
  setWeatherText(text)
}
```

### 使用示例
```typescript
import { usePetStore } from '@/store/usePetStore';

const MyComponent = () => {
  // 方式 1: 获取单个值
  const petType = usePetStore((s) => s.petType);
  
  // 方式 2: 获取多个值
  const { bubble, weatherText } = usePetStore();
  
  // 方式 3: 调用 action
  const showBubble = usePetStore((s) => s.showBubble);
  showBubble('Hello!', 'water');
};
```

---

## 🔧 常用代码片段

### 改变宠物类型
```typescript
// 从 Store
usePetStore.setState({ petType: 'dog' });

// 或使用 action
const setPetType = usePetStore((s) => s.setPetType);
setPetType('rabbit');

// 从 Electron IPC
eAPI().changePet('cat');
```

### 显示气泡消息
```typescript
const showBubble = usePetStore((s) => s.showBubble);

// 简单消息
showBubble('Hello World!');

// 带提醒类型
showBubble('记得喝水！', 'water');
```

### 触发动画
```typescript
const setAnimState = usePetStore((s) => s.setAnimState);

// 播放动画
setAnimState('happy');

// 2秒后恢复待机
setTimeout(() => setAnimState('idle'), 2000);
```

### 添加新提醒
```typescript
const setReminderSetting = usePetStore((s) => s.setReminderSetting);

setReminderSetting('water', {
  enabled: true,
  interval: 45,  // 45 分钟
});
```

---

## 🎯 IPC 通信

### 暴露给渲染进程的 API (preload.ts)
```typescript
window.electronAPI = {
  // 事件监听
  onChangePet(callback: (type: string) => void)
  onUpdateReminders(callback: (reminders: ReminderSettings) => void)
  onTriggerReminder(callback: (type: string) => void)
  
  // 事件触发
  showContextMenu()
  changePet(type: string)
  updateReminders(reminders: ReminderSettings)
  testReminder(type: string)
  
  // 数据存储
  saveSettings(data: any)
  getSettings()
  
  // 清理
  removeAllListeners(channel: string)
}
```

### 使用 IPC
```typescript
// 调用 IPC API
const eAPI = () => (window as any).electronAPI;

// 显示右键菜单
eAPI().showContextMenu();

// 切换宠物
eAPI().changePet('dog');

// 测试提醒
eAPI().testReminder('water');

// 监听事件
eAPI().onChangePet((type) => {
  console.log('宠物已切换:', type);
});

// 移除监听
eAPI().removeAllListeners('change-pet');
```

---

## 🎬 动画系统

### 生成宠物帧
```typescript
import { generatePetFrames } from '@/game/petArtist';

const frames = generatePetFrames('cat');
// 返回:
// {
//   idle: [HTMLCanvasElement, ...],
//   happy: [HTMLCanvasElement, ...],
//   sleep: [HTMLCanvasElement, ...],
//   remind: [HTMLCanvasElement, ...],
//   walk: [HTMLCanvasElement, ...],
// }
```

### 在 Phaser 中播放动画
```typescript
// PetScene.ts 中
this.petSprite.play('anim_cat_happy', true);  // true = force

// 或设置动画状态 (自动更新)
this.setAnimState('happy');
```

---

## 📡 API 集成

### 天气 API (wttr.in)
```
GET https://wttr.in/{city}?format=j1&lang=zh

响应示例:
{
  current_condition: [{
    temp_C: 25,
    weatherCode: 113,
    weatherDesc: [...],
    lang_zh: [{ value: '晴' }]
  }]
}

使用:
useWeather('北京');  // 自动获取并每 30 分钟刷新
```

---

## 🐛 调试技巧

### 查看 Store 状态
```typescript
// 在控制台打印整个状态树
console.log(usePetStore.getState());

// 订阅状态变化
const unsubscribe = usePetStore.subscribe(
  (state) => console.log('State changed:', state)
);
```

### 查看 Phaser 调试信息
```typescript
// 在 PetGame.tsx 创建时
const game = new Game({
  debug: true,  // 启用调试
  // ...
});
```

### 检查 Electron IPC
```typescript
// 在主进程添加日志
ipcMain.on('channel-name', (event, data) => {
  console.log('[IPC]', 'channel-name', data);
});
```

---

## 📁 常用路径别名

```typescript
// tsconfig.json 中定义
'@/*'           → 'src/*'
'@electron/*'   → 'electron/*'

// 使用示例
import { usePetStore } from '@/store/usePetStore';
import type { PetType } from '@/types/pet';
```

---

## 🎯 关键函数入口

### 用户点击宠物时
```
App.tsx:handlePetClick()
  → showBubble(greeting)
  → setAnimState('happy')
  → PetGame.tsx useEffect 监听
    → PetScene.setAnimState('happy')
      → petSprite.play('anim_cat_happy', true)
        → Phaser 播放动画
```

### 提醒触发时
```
useReminder() setInterval
  → showBubble(msg, type)
  → setAnimState('remind')
  → MessageBubble 显示
  → 2秒后 setAnimState('idle')
```

### 应用启动时
```
npm run dev
  → Electron main.ts
    → createWindow()
    → src/main.tsx
      → App.tsx (main route)
        → useReminder()
        → useWeather()
        → PetGame 初始化 Phaser
```

---

## ✅ 常见任务

### 添加新宠物
1. 在 `types/pet.ts` 中添加类型
2. 在 `types/pet.ts` 中 `PET_CONFIGS` 添加配置
3. 在 `petArtist.ts` 中添加 `COLORS` 和绘制逻辑
4. 在 `SettingsPage.tsx` 中添加选项

### 添加新动画状态
1. 在 `types/pet.ts` 中 `AnimationState` 添加
2. 在 `PetScene.ts` 中 `ANIM_FRAME_RATE` 添加帧率
3. 在 `petArtist.ts` 中 `generatePetFrames()` 添加帧生成

### 添加新提醒类型
1. 在 `types/reminder.ts` 中 `ReminderType` 添加
2. 在 `types/reminder.ts` 中 `REMINDER_CONFIGS` 添加配置
3. 在 `useReminder.ts` 中 `REMINDER_MESSAGES` 添加消息
4. 在 `usePetStore.ts` 中 `reminders` 初始值添加

### 修改提醒间隔
```typescript
// store/usePetStore.ts
reminders: {
  water: { enabled: true, interval: 45 },  // 改这里（分钟）
  eye:   { enabled: true, interval: 30 },
  stand: { enabled: true, interval: 60 },
},
```

---

## 🔍 性能优化检查清单

- [ ] Phaser FPS 设置合理 (当前 15 fps)
- [ ] 不必要的组件重渲染？(使用 memo 或 usePetStore 选择器)
- [ ] 定时器是否正确清理？(useEffect return cleanup)
- [ ] Canvas 帧是否缓存？(当前每次切换宠物重新生成)
- [ ] IPC 消息是否频繁？(考虑节流或防抖)

---

## 📚 相关文档

- `PROJECT_ARCHITECTURE_ANALYSIS.md` - 完整项目分析
- `ARCHITECTURE_DIAGRAMS.md` - 架构关系图
- `QUICK_REFERENCE.md` - 本文档

---

## 🚀 下一步

### 建议的改进方向
1. ✨ 添加宠物养成系统（等级、经验、好感度）
2. 🎵 添加背景音乐和音效
3. 📊 添加数据分析和统计
4. ☁️ 实现云端备份
5. 🖼️ 自定义宠物外观
6. 🤖 集成 AI 对话
7. 🌐 跨平台支持

---

## ⚡ 速查表

| 概念 | 文件 | 关键函数 |
|------|------|---------|
| 宠物绘制 | petArtist.ts | `generatePetFrames()` |
| 动画播放 | PetScene.ts | `setAnimState()` |
| 状态管理 | usePetStore.ts | `setPetType()` |
| 气泡显示 | MessageBubble.tsx | `showBubble()` |
| 定时提醒 | useReminder.ts | `setInterval()` |
| 天气获取 | useWeather.ts | `fetch()` |
| IPC 通信 | main.ts | `ipcMain.on()` |
| 设置存储 | electron-store | `store.set()` |

