import { app, Menu, Tray, nativeImage, BrowserWindow, screen } from 'electron';
import { getMainWindow } from './main';

let tray: Tray | null = null;

export function createTray(mainWindow: BrowserWindow): Tray {
  // 由于无法直接用 SVG，先用空图标+标题
  const icon = nativeImage.createEmpty();
  
  tray = new Tray(icon);
  
  // macOS 可以显示标题文字
  if (process.platform === 'darwin') {
    tray.setTitle('🐱');
  }
  tray.setToolTip('Happy Pet - 你的桌面宠物');

  // 辅助函数：安全获取当前有效的 mainWindow
  function getWin(): BrowserWindow | null {
    const win = getMainWindow();
    if (win && !win.isDestroyed()) {
      return win;
    }
    return null;
  }

  // 创建右键菜单
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '🐱 小橘猫',
      type: 'radio',
      checked: true,
      click: () => {
        getWin()?.webContents.send('change-pet', 'cat');
        updateMenuChecked('cat');
      }
    },
    {
      label: '🐕 柴犬',
      type: 'radio',
      click: () => {
        getWin()?.webContents.send('change-pet', 'dog');
        updateMenuChecked('dog');
      }
    },
    {
      label: '🐰 垂耳兔',
      type: 'radio',
      click: () => {
        getWin()?.webContents.send('change-pet', 'rabbit');
        updateMenuChecked('rabbit');
      }
    },
    { type: 'separator' },
    {
      label: '⚙️ 设置',
      click: () => {
        const win = getWin();
        if (win) {
          win.webContents.send('open-settings');
          win.show();
          win.focus();
        }
      }
    },
    {
      label: '📍 重置位置',
      click: () => {
        const win = getWin();
        if (win) {
          const primaryDisplay = screen.getPrimaryDisplay();
          const { width, height } = primaryDisplay.workAreaSize;
          win.setPosition(width - 250, height - 350);
          win.show();
        }
      }
    },
    { type: 'separator' },
    {
      label: '👁️ 显示/隐藏',
      click: () => {
        const win = getWin();
        if (win) {
          if (win.isVisible()) {
            win.hide();
          } else {
            win.show();
          }
        }
      }
    },
    {
      label: '🔄 重启宠物',
      click: () => {
        const win = getWin();
        if (win) {
          win.webContents.reload();
        }
      }
    },
    {
      label: '🔄 重启应用',
      click: () => {
        app.relaunch();
        app.quit();
      }
    },
    {
      label: '❌ 退出',
      click: () => {
        app.quit();
      }
    }
  ]);

  // 记录当前选中的宠物
  let currentPet = 'cat';
  
  function updateMenuChecked(pet: string) {
    currentPet = pet;
    const petEmoji: Record<string, string> = {
      cat: '🐱',
      dog: '🐕',
      rabbit: '🐰'
    };
    if (process.platform === 'darwin') {
      tray?.setTitle(petEmoji[pet] || '🐱');
    }
  }

  tray.setContextMenu(contextMenu);

  // 点击托盘图标显示/隐藏窗口
  tray.on('click', () => {
    const win = getWin();
    if (win) {
      if (win.isVisible()) {
        win.hide();
      } else {
        win.show();
      }
    }
  });

  // 右键显示菜单（Windows/Linux 需要）
  tray.on('right-click', () => {
    tray?.popUpContextMenu(contextMenu);
  });

  return tray;
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}
