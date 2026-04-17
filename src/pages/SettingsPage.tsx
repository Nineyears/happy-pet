import { useState, useEffect, useCallback } from 'react';
import { PetType, PET_CONFIGS } from '../types/pet';
import { ReminderType, REMINDER_CONFIGS } from '../types/reminder';
import { ReminderSettings } from '../store/usePetStore';
import type { ElectronAPI } from '../types/electronAPI';
import { TIME_INTERVAL_OPTIONS } from '../config/constants';
import styles from './SettingsPage.module.css';

// ─── Type-safe access to Electron API ────────────────────────
const getElectronAPI = (): ElectronAPI | null => {
  return typeof window !== 'undefined' && window.electronAPI ? window.electronAPI : null;
};

const PET_DESCS: Record<PetType, string> = {
  cat:    '温柔可爱的小橘猫',
  dog:    '活泼忠诚的柴犬',
  rabbit: '软萌呆萌的垂耳兔',
};

const DEFAULT_REMINDERS: ReminderSettings = {
  water: { enabled: true, interval: 30 },
  eye:   { enabled: true, interval: 20 },
  stand: { enabled: true, interval: 45 },
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'pet' | 'reminder'>('pet');
  const [currentPet, setCurrentPet] = useState<PetType>('cat');
  const [reminders, setReminders] = useState<ReminderSettings>(DEFAULT_REMINDERS);
  const [saved, setSaved] = useState(false);

  // ─── 从 electron-store 加载设置 ────────────────────────────
  useEffect(() => {
    const api = getElectronAPI();
    api?.getSettings().then((s) => {
      if (s?.currentPet) setCurrentPet(s.currentPet);
      if (s?.reminders)  setReminders(s.reminders);
    });
  }, []);

  // ─── 保存 ───────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    const api = getElectronAPI();
    if (!api) return;

    await api.saveSettings({ currentPet, reminders });
    api.changePet(currentPet);
    api.updateReminders(reminders);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [currentPet, reminders]);

  // ─── 提醒控制 ───────────────────────────────────────────────
  const toggleReminder = (type: ReminderType) => {
    setReminders((prev) => ({
      ...prev,
      [type]: { ...prev[type], enabled: !prev[type].enabled },
    }));
  };

  const setInterval = (type: ReminderType, interval: number) => {
    setReminders((prev) => ({
      ...prev,
      [type]: { ...prev[type], interval },
    }));
  };

  const testReminder = (type: ReminderType) => {
    getElectronAPI()?.testReminder(type);
  };

  return (
    <div className={styles.page}>
      {/* 顶栏 */}
      <div className={styles.header}>
        <h1>⚙️ Happy Pet 设置</h1>
      </div>

      {/* 标签 */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'pet' ? styles.active : ''}`}
          onClick={() => setActiveTab('pet')}
        >
          🐾 宠物选择
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'reminder' ? styles.active : ''}`}
          onClick={() => setActiveTab('reminder')}
        >
          ⏰ 提醒设置
        </button>
      </div>

      {/* 内容 */}
      <div className={styles.content}>
        {activeTab === 'pet' && (
          <div className={styles.petList}>
            {(Object.keys(PET_CONFIGS) as PetType[]).map((type) => {
              const cfg = PET_CONFIGS[type];
              const selected = currentPet === type;
              return (
                <button
                  key={type}
                  className={`${styles.petCard} ${selected ? styles.selected : ''}`}
                  onClick={() => setCurrentPet(type)}
                >
                  <span className={styles.petEmoji}>{cfg.emoji}</span>
                  <div className={styles.petInfo}>
                    <div className={styles.petName}>{cfg.name}</div>
                    <div className={styles.petDesc}>{PET_DESCS[type]}</div>
                  </div>
                  {selected && <span className={styles.petCheck}>✓</span>}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'reminder' && (
          <div className={styles.reminderList}>
            {(Object.keys(REMINDER_CONFIGS) as ReminderType[]).map((type) => {
              const cfg = REMINDER_CONFIGS[type];
              const setting = reminders[type];
              return (
                <div
                  key={type}
                  className={`${styles.reminderCard} ${!setting.enabled ? styles.disabled : ''}`}
                >
                  <div className={styles.reminderHeader}>
                    <div className={styles.reminderTitle}>
                      <span className={styles.reminderEmoji}>{cfg.emoji}</span>
                      <span>{cfg.name}</span>
                    </div>
                    <label className={styles.toggle}>
                      <input
                        type="checkbox"
                        checked={setting.enabled}
                        onChange={() => toggleReminder(type)}
                      />
                      <span className={styles.toggleSlider} />
                    </label>
                  </div>

                  <div className={styles.reminderControls}>
                    <span className={styles.intervalLabel}>提醒间隔：</span>
                    <select
                      className={styles.intervalSelect}
                      value={setting.interval}
                      disabled={!setting.enabled}
                      onChange={(e) => setInterval(type, Number(e.target.value))}
                    >
                      {TIME_INTERVAL_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <button
                      className={styles.testBtn}
                      disabled={!setting.enabled}
                      onClick={() => testReminder(type)}
                    >
                      🔔 测试
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 底部保存 */}
      <div className={styles.footer}>
        <button
          className={`${styles.saveBtn} ${saved ? styles.saved : ''}`}
          onClick={handleSave}
        >
          {saved ? '✓ 已保存' : '💾 保存设置'}
        </button>
      </div>
    </div>
  );
}
