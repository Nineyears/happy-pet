import { useEffect } from 'react';
import { PetGame } from './game/PetGame';
import { MessageBubble } from './components/MessageBubble';
import { useReminder } from './hooks/useReminder';
import { useWeather } from './hooks/useWeather';
import { useWindowDrag } from './hooks/useWindowDrag';
import { usePetStore } from './store/usePetStore';
import { PetType } from './types/pet';
import { ReminderType } from './types/reminder';
import { ReminderSettings } from './store/usePetStore';
import './styles/global.css';

// 运行时 API（由 preload 注入，类型在 preload.ts 全局声明）
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const eAPI = () => (window as any).electronAPI;

export default function App() {
  const { onMouseDown } = useWindowDrag();
  const setPetType   = usePetStore((s) => s.setPetType);
  const setAnimState = usePetStore((s) => s.setAnimState);
  const showBubble   = usePetStore((s) => s.showBubble);
  const weatherText  = usePetStore((s) => s.weatherText);
  const setReminderSetting = usePetStore((s) => s.setReminderSetting);

  // 启动提醒系统 & 天气
  useReminder();
  useWeather('北京');

  // ─── IPC 监听 ─────────────────────────────────────────────
  useEffect(() => {
    const api = eAPI();
    if (!api) return;

    // 切换宠物
    api.onChangePet((type: string) => {
      if (['cat', 'dog', 'rabbit'].includes(type)) {
        setPetType(type as PetType);
      }
    });

    // 更新提醒设置
    api.onUpdateReminders((reminders: ReminderSettings) => {
      (Object.keys(reminders) as ReminderType[]).forEach((type) => {
        setReminderSetting(type, reminders[type]);
      });
    });

    // 触发测试提醒
    api.onTriggerReminder((type: string) => {
      const msgs: Record<string, string> = {
        water: '💧 喝水时间到！保持水分很重要哦～',
        eye:   '👀 休息一下眼睛吧！看看远处的风景～',
        stand: '🧘 起来活动一下！久坐不好哦～',
      };
      showBubble(msgs[type] ?? '提醒测试', type as ReminderType);
      setAnimState('remind');
      setTimeout(() => setAnimState('idle'), 2000);
    });

    return () => {
      api.removeAllListeners('change-pet');
      api.removeAllListeners('update-reminders');
      api.removeAllListeners('trigger-reminder');
    };
  }, [setPetType, setReminderSetting, showBubble, setAnimState]);

  // ─── 宠物点击 ─────────────────────────────────────────────
  const handlePetClick = () => {
    const greetings = [
      weatherText,
      '你好呀，主人！🎉',
      '今天也要加油哦！💪',
      '摸摸我~',
      '想我了吗？😊',
    ];
    showBubble(greetings[Math.floor(Math.random() * greetings.length)]);
    setAnimState('happy');
    setTimeout(() => setAnimState('idle'), 2000);
  };

  // ─── 右键菜单 ─────────────────────────────────────────────
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    eAPI()?.showContextMenu();
  };

  return (
    <div
      onMouseDown={onMouseDown}
      onContextMenu={handleContextMenu}
      style={{
        width: 128,
        height: 128 + 70,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        position: 'relative',
        paddingTop: 70,
        cursor: 'grab',
      }}
    >
      <MessageBubble />
      <PetGame onPetClick={handlePetClick} />
    </div>
  );
}
