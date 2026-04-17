import { create } from 'zustand';
import { PetType, AnimationState } from '../types/pet';
import { ReminderType } from '../types/reminder';

// ─── 气泡消息 ────────────────────────────────────────────────
export interface BubbleMessage {
  id: number;
  text: string;
  reminderType?: ReminderType;
}

// ─── 提醒配置（持久化单元）──────────────────────────────────
export interface ReminderSetting {
  enabled: boolean;
  interval: number; // 分钟
}

export type ReminderSettings = Record<ReminderType, ReminderSetting>;

// ─── Store 状态 ──────────────────────────────────────────────
interface PetState {
  // 宠物
  petType: PetType;
  animState: AnimationState;

  // 气泡
  bubble: BubbleMessage | null;

  // 提醒设置
  reminders: ReminderSettings;

  // 天气
  weatherText: string;

  // Actions
  setPetType: (type: PetType) => void;
  setAnimState: (state: AnimationState) => void;
  showBubble: (text: string, reminderType?: ReminderType) => void;
  clearBubble: () => void;
  setReminderSetting: (type: ReminderType, setting: Partial<ReminderSetting>) => void;
  setWeatherText: (text: string) => void;
}

let bubbleIdCounter = 0;

export const usePetStore = create<PetState>((set) => ({
  petType: 'cat',
  animState: 'idle',
  bubble: null,
  weatherText: '获取天气中...',

  reminders: {
    water: { enabled: true, interval: 30 },
    eye:   { enabled: true, interval: 20 },
    stand: { enabled: true, interval: 45 },
  },

  setPetType: (type) => set({ petType: type }),

  setAnimState: (state) => set({ animState: state }),

  showBubble: (text, reminderType) =>
    set({ bubble: { id: ++bubbleIdCounter, text, reminderType } }),

  clearBubble: () => set({ bubble: null }),

  setReminderSetting: (type, setting) =>
    set((s) => ({
      reminders: {
        ...s.reminders,
        [type]: { ...s.reminders[type], ...setting },
      },
    })),

  setWeatherText: (text) => set({ weatherText: text }),
}));
