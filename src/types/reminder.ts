// 提醒类型定义

export type ReminderType = 'water' | 'eye' | 'stand';

export interface ReminderConfig {
  type: ReminderType;
  name: string;
  emoji: string;
  message: string;
  defaultInterval: number; // 分钟
  enabled: boolean;
}

export const REMINDER_CONFIGS: Record<ReminderType, ReminderConfig> = {
  water: {
    type: 'water',
    name: '喝水提醒',
    emoji: '💧',
    message: '主人，该喝水啦！保持水分很重要哦~',
    defaultInterval: 45,
    enabled: true
  },
  eye: {
    type: 'eye',
    name: '护眼提醒',
    emoji: '👀',
    message: '主人，让眼睛休息一下吧！看看远处~',
    defaultInterval: 45,
    enabled: true
  },
  stand: {
    type: 'stand',
    name: '久坐提醒',
    emoji: '🧘',
    message: '主人，坐太久啦！站起来活动一下~',
    defaultInterval: 60,
    enabled: true
  }
};

export interface ReminderState {
  type: ReminderType;
  interval: number;
  enabled: boolean;
  lastTriggered: number | null;
}

export interface WeatherData {
  city: string;
  temp: number;
  description: string;
  icon: string;
}

export interface CalendarEvent {
  title: string;
  startTime: Date;
  endTime: Date;
  isAllDay: boolean;
}
