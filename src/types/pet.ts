// 宠物类型定义

export type PetType = 'cat' | 'dog' | 'rabbit';

export type AnimationState = 
  | 'idle'      // 待机
  | 'walk'      // 行走
  | 'happy'     // 开心
  | 'sleep'     // 睡觉
  | 'remind';   // 提醒

export interface PetConfig {
  type: PetType;
  name: string;
  emoji: string;  // MVP 阶段用 emoji 占位
  color: string;
}

export const PET_CONFIGS: Record<PetType, PetConfig> = {
  cat: {
    type: 'cat',
    name: '小橘猫',
    emoji: '🐱',
    color: '#FFA500'
  },
  dog: {
    type: 'dog',
    name: '柴犬',
    emoji: '🐕',
    color: '#D2691E'
  },
  rabbit: {
    type: 'rabbit',
    name: '垂耳兔',
    emoji: '🐰',
    color: '#FFB6C1'
  }
};
