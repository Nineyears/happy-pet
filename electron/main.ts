import { app, BrowserWindow, ipcMain, screen, Menu } from 'electron';
import path from 'path';
import Store from 'electron-store';
import { createTray, destroyTray } from './tray';

// ─── electron-store 持久化 ────────────────────────────────────
const store = new Store({
  defaults: {
    currentPet: 'cat',
    reminders: {
      water: { enabled: true, interval: 30 },
      eye:   { enabled: true, interval: 20 },
      stand: { enabled: true, interval: 45 },
    },
    windowX: -1,
    windowY: -1,
  },
});

let mainWindow: BrowserWindow | null = null;
let settingsWindow: BrowserWindow | null = null;

// 供 tray.ts 动态获取 mainWindow
export function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}

// ─── 设置窗口 ─────────────────────────────────────────────────
function createSettingsWindow() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;

  settingsWindow = new BrowserWindow({
    width: 420,
    height: 540,
    x: Math.floor(sw / 2 - 210),
    y: Math.floor(sh / 2 - 270),
    frame: true,
    resizable: false,
    minimizable: true,
    maximizable: false,
    title: 'Happy Pet 设置',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    settingsWindow.loadURL(`${process.env.VITE_DEV_SERVER_URL}#/settings`);
  } else {
    settingsWindow.loadFile(path.join(__dirname, '../dist/index.html'), { hash: '/settings' });
  }

  settingsWindow.on('closed', () => { settingsWindow = null; });
}

// ─── 右键菜单 ─────────────────────────────────────────────────
function createContextMenu() {
  return Menu.buildFromTemplate([
    {
      label: '🐱 小橘猫', type: 'radio', checked: true,
      click: () => mainWindow?.webContents.send('change-pet', 'cat'),
    },
    {
      label: '🐕 柴犬', type: 'radio',
      click: () => mainWindow?.webContents.send('change-pet', 'dog'),
    },
    {
      label: '🐰 垂耳兔', type: 'radio',
      click: () => mainWindow?.webContents.send('change-pet', 'rabbit'),
    },
    { type: 'separator' },
    { label: '⚙️ 设置', click: createSettingsWindow },
    {
      label: '📍 重置位置',
      click: () => {
        const { width, height } = screen.getPrimaryDisplay().workAreaSize;
        mainWindow?.setPosition(width - 250, height - 350);
      },
    },
    { type: 'separator' },
    {
      label: '🔄 重启宠物',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.reload();
        } else {
          createWindow();
          if (mainWindow) createTray(mainWindow);
        }
      },
    },
    {
      label: '🔄 重启应用',
      click: () => { app.relaunch(); app.quit(); },
    },
    { label: '❌ 退出', click: () => app.quit() },
  ]);
}

// ─── 主窗口 ───────────────────────────────────────────────────
function createWindow() {
  const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;

  // 读取上次保存的位置
  const savedX = store.get('windowX') as number;
  const savedY = store.get('windowY') as number;
  const x = savedX >= 0 ? savedX : sw - 250;
  const y = savedY >= 0 ? savedY : sh - 350;

  mainWindow = new BrowserWindow({
    width: 200,
    height: 300,
    x,
    y,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: false,
    skipTaskbar: true,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    // 开发时打开 DevTools
    // mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // 保存窗口位置
  mainWindow.on('moved', () => {
    if (mainWindow) {
      const [wx, wy] = mainWindow.getPosition();
      store.set('windowX', wx);
      store.set('windowY', wy);
    }
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

// ─── IPC Handlers ─────────────────────────────────────────────

// 窗口移动
ipcMain.on('window-move', (event, { deltaX, deltaY }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    const [x, y] = win.getPosition();
    win.setPosition(x + deltaX, y + deltaY);
  }
});

ipcMain.handle('get-window-position', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  return win ? win.getPosition() : [0, 0];
});

ipcMain.on('set-window-position', (event, { x, y }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win?.setPosition(x, y);
});

// 右键菜单
ipcMain.on('show-context-menu', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) createContextMenu().popup({ window: win });
});

// 设置窗口 → 主窗口转发
ipcMain.on('settings-change-pet', (_, petType) => {
  mainWindow?.webContents.send('change-pet', petType);
});

ipcMain.on('settings-update-reminders', (_, reminders) => {
  mainWindow?.webContents.send('update-reminders', reminders);
});

ipcMain.on('test-reminder', (_, type) => {
  mainWindow?.webContents.send('trigger-reminder', type);
});

// 持久化设置
ipcMain.handle('get-settings', () => ({
  currentPet: store.get('currentPet'),
  reminders:  store.get('reminders'),
}));

ipcMain.handle('save-settings', (_, settings) => {
  if (settings.currentPet) store.set('currentPet', settings.currentPet);
  if (settings.reminders)  store.set('reminders',  settings.reminders);
});

// ─── App 生命周期 ──────────────────────────────────────────────
app.whenReady().then(() => {
  // 开机自启动（生产模式）
  if (!process.env.VITE_DEV_SERVER_URL) {
    app.setLoginItemSettings({
      openAtLogin: true,
      openAsHidden: true,
    });
  }

  createWindow();
  if (mainWindow) createTray(mainWindow);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  destroyTray();
  if (process.platform !== 'darwin') app.quit();
});
