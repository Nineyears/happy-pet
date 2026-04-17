import { contextBridge, ipcRenderer } from 'electron';
import { ReminderSettings } from '../src/store/usePetStore';
import { PetType } from '../src/types/pet';

export interface AppSettings {
  currentPet: PetType;
  reminders: ReminderSettings;
}

contextBridge.exposeInMainWorld('electronAPI', {
  // ─── 窗口操作 ─────────────────────────────────────────────
  moveWindow: (dx: number, dy: number) =>
    ipcRenderer.send('window-move', { deltaX: dx, deltaY: dy }),

  getWindowPosition: (): Promise<[number, number]> =>
    ipcRenderer.invoke('get-window-position'),

  setWindowPosition: (x: number, y: number) =>
    ipcRenderer.send('set-window-position', { x, y }),

  showContextMenu: () =>
    ipcRenderer.send('show-context-menu'),

  // ─── 宠物/提醒（设置窗口 → 主窗口） ──────────────────────
  changePet: (petType: string) =>
    ipcRenderer.send('settings-change-pet', petType),

  updateReminders: (reminders: ReminderSettings) =>
    ipcRenderer.send('settings-update-reminders', reminders),

  testReminder: (type: string) =>
    ipcRenderer.send('test-reminder', type),

  // ─── 持久化设置 ──────────────────────────────────────────
  getSettings: (): Promise<AppSettings> =>
    ipcRenderer.invoke('get-settings'),

  saveSettings: (settings: AppSettings): Promise<void> =>
    ipcRenderer.invoke('save-settings', settings),

  // ─── 事件监听 ────────────────────────────────────────────
  onChangePet: (cb: (petType: string) => void) =>
    ipcRenderer.on('change-pet', (_, t) => cb(t)),

  onUpdateReminders: (cb: (reminders: ReminderSettings) => void) =>
    ipcRenderer.on('update-reminders', (_, r) => cb(r)),

  onTriggerReminder: (cb: (type: string) => void) =>
    ipcRenderer.on('trigger-reminder', (_, t) => cb(t)),

  onOpenSettings: (cb: () => void) =>
    ipcRenderer.on('open-settings', () => cb()),

  removeAllListeners: (channel: string) =>
    ipcRenderer.removeAllListeners(channel),
});

// ─── 全局类型声明 ─────────────────────────────────────────────
declare global {
  interface Window {
    electronAPI: {
      moveWindow(dx: number, dy: number): void;
      getWindowPosition(): Promise<[number, number]>;
      setWindowPosition(x: number, y: number): void;
      showContextMenu(): void;
      changePet(petType: string): void;
      updateReminders(reminders: ReminderSettings): void;
      testReminder(type: string): void;
      getSettings(): Promise<AppSettings>;
      saveSettings(settings: AppSettings): Promise<void>;
      onChangePet(cb: (petType: string) => void): void;
      onUpdateReminders(cb: (reminders: ReminderSettings) => void): void;
      onTriggerReminder(cb: (type: string) => void): void;
      onOpenSettings(cb: () => void): void;
      removeAllListeners(channel: string): void;
    };
  }
}
