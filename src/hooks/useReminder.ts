/**
 * useReminder.ts
 * 健康提醒定时器，状态直接写入 Zustand store。
 * 与 React 渲染循环解耦，使用 ref 管理定时器。
 */

import { useEffect, useRef } from 'react';
import { usePetStore } from '../store/usePetStore';
import { ReminderType } from '../types/reminder';
import { REMINDER_MESSAGES, REMINDER_ANIMATION_STATE, REMINDER_RETURN_TO_IDLE_AFTER, IDLE_ANIMATION_STATE } from '../config/constants';

export function useReminder() {
  const reminders = usePetStore((s) => s.reminders);
  const showBubble = usePetStore((s) => s.showBubble);
  const setAnimState = usePetStore((s) => s.setAnimState);

  // 定时器 refs（不参与渲染）
  const timersRef = useRef<Record<ReminderType, ReturnType<typeof setInterval> | null>>({
    water: null,
    eye:   null,
    stand: null,
  });

  // 始终持有最新 store 引用（避免闭包过期）
  const storeRef = useRef({ reminders, showBubble, setAnimState });
  storeRef.current = { reminders, showBubble, setAnimState };

  useEffect(() => {
    const types: ReminderType[] = ['water', 'eye', 'stand'];

    function setupTimer(type: ReminderType) {
      // 清旧定时器
      if (timersRef.current[type]) {
        clearInterval(timersRef.current[type]!);
        timersRef.current[type] = null;
      }

      const { reminders: r } = storeRef.current;
      const setting = r[type];
      if (!setting.enabled || setting.interval <= 0) return;

      timersRef.current[type] = setInterval(() => {
        const { showBubble: sb, setAnimState: sa } = storeRef.current;
        sb(REMINDER_MESSAGES[type], type);
        sa(REMINDER_ANIMATION_STATE);
        // 动画持续时间后回到 idle
        setTimeout(() => storeRef.current.setAnimState(IDLE_ANIMATION_STATE), REMINDER_RETURN_TO_IDLE_AFTER);
      }, setting.interval * 60 * 1000);
    }

    types.forEach(setupTimer);

    return () => {
      types.forEach((t) => {
        if (timersRef.current[t]) {
          clearInterval(timersRef.current[t]!);
          timersRef.current[t] = null;
        }
      });
    };
    // 当 reminders 设置变化时重建定时器
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminders]);
}
