import { useEffect, useState } from 'react';
import { usePetStore } from '../store/usePetStore';
import { REMINDER_CONFIGS } from '../types/reminder';
import styles from './MessageBubble.module.css';

export function MessageBubble() {
  const bubble = usePetStore((s) => s.bubble);
  const clearBubble = usePetStore((s) => s.clearBubble);
  const [visible, setVisible] = useState(false);

  // 每次 bubble 更新时重置可见性
  useEffect(() => {
    if (!bubble) {
      setVisible(false);
      return;
    }

    // 短暂延迟触发过渡动画
    const showTimer = setTimeout(() => setVisible(true), 20);

    // 5 秒后自动消失
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(clearBubble, 300);
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [bubble, clearBubble]);

  if (!bubble) return null;

  const emoji = bubble.reminderType
    ? REMINDER_CONFIGS[bubble.reminderType].emoji
    : '💬';

  return (
    <div className={`${styles.bubble} ${visible ? '' : styles.hidden}`}>
      <button className={styles.close} onClick={() => { setVisible(false); setTimeout(clearBubble, 300); }}>✕</button>
      <div className={styles.emoji}>{emoji}</div>
      <div className={styles.text}>{bubble.text}</div>
    </div>
  );
}

export default MessageBubble;
