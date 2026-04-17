/**
 * PetScene.ts
 * Phaser 4 场景：加载程序化帧 → 创建动画 → 驱动宠物精灵
 *
 * 关键设计：
 * - Canvas → dataURL → Image 转换（Phaser 4 addSpriteSheet 只接受 HTMLImageElement）
 * - 全部帧同步预生成 dataURL，在 create() 里同步注册，避免异步回调中 scene 已销毁
 */

import { Scene, GameObjects } from 'phaser';
import { PetType, AnimationState } from '../types/pet';
import { generatePetFrames, FRAME_SIZE } from './petArtist';

const ANIM_FRAME_RATE: Record<AnimationState, number> = {
  idle:   4,
  happy:  10,
  sleep:  3,
  remind: 8,
  walk:   6,
};

const ALL_STATES: AnimationState[] = ['idle', 'happy', 'sleep', 'remind', 'walk'];

// 预生成所有宠物帧的 dataURL（同步，在 Phaser 初始化前完成）
const FRAME_DATA_URLS = new Map<string, { url: string; frameCount: number }>();

function ensureFrameDataURLs(type: PetType) {
  if (FRAME_DATA_URLS.has(`${type}_idle`)) return; // 已生成

  const frames = generatePetFrames(type);
  ALL_STATES.forEach((state) => {
    const frameList = frames[state];
    const frameCount = frameList.length;

    const sheet = document.createElement('canvas');
    sheet.width  = FRAME_SIZE * frameCount;
    sheet.height = FRAME_SIZE;
    const ctx = sheet.getContext('2d')!;
    frameList.forEach((f, i) => ctx.drawImage(f, i * FRAME_SIZE, 0));

    FRAME_DATA_URLS.set(`${type}_${state}`, {
      url: sheet.toDataURL(),
      frameCount,
    });
  });
}

export class PetScene extends Scene {
  private petSprite: GameObjects.Sprite | null = null;
  private currentPetType: PetType = 'cat';
  private currentAnimState: AnimationState = 'idle';
  private pendingPetType: PetType | null = null;
  private pendingAnimState: AnimationState | null = null;
  private isReady = false;

  onClickPet?: () => void;

  constructor() {
    super({ key: 'PetScene' });
  }

  preload() {
    // 在 preload 阶段把所有帧作为 image 加载进 Phaser cache
    const type = this.currentPetType;
    ensureFrameDataURLs(type);

    ALL_STATES.forEach((state) => {
      const key = `${type}_${state}`;
      const data = FRAME_DATA_URLS.get(key);
      if (data && !this.textures.exists(key)) {
        this.load.image(key, data.url);
      }
    });
  }

  create() {
    const type = this.currentPetType;
    this._registerSpriteSheetsAndAnims(type);
    this._buildSprite(type);
    this.isReady = true;

    // 处理 preload 之前积压的指令
    if (this.pendingPetType && this.pendingPetType !== type) {
      this._switchPet(this.pendingPetType);
    } else if (this.pendingAnimState) {
      this._playAnim(type, this.pendingAnimState);
    }
    this.pendingPetType = null;
    this.pendingAnimState = null;
  }

  // ─── 公共控制接口（React 调用） ──────────────────────────────

  setPetType(type: PetType) {
    if (type === this.currentPetType) return;
    if (!this.isReady) {
      this.pendingPetType = type;
      return;
    }
    this._switchPet(type);
  }

  setAnimState(state: AnimationState) {
    if (state === this.currentAnimState) return;
    this.currentAnimState = state;
    if (!this.isReady) {
      this.pendingAnimState = state;
      return;
    }
    this._playAnim(this.currentPetType, state);
  }

  // ─── 内部 ────────────────────────────────────────────────────

  private _sheetKey(type: PetType, state: AnimationState) {
    return `sheet_${type}_${state}`;
  }

  private _animKey(type: PetType, state: AnimationState) {
    return `anim_${type}_${state}`;
  }

  private _registerSpriteSheetsAndAnims(type: PetType) {
    ALL_STATES.forEach((state) => {
      const imgKey   = `${type}_${state}`;
      const sheetKey = this._sheetKey(type, state);
      const animKey  = this._animKey(type, state);
      const data     = FRAME_DATA_URLS.get(imgKey);
      if (!data) return;

      // image → spritesheet
      if (!this.textures.exists(sheetKey)) {
        const img = this.textures.get(imgKey).getSourceImage() as HTMLImageElement;
        this.textures.addSpriteSheet(sheetKey, img, {
          frameWidth:  FRAME_SIZE,
          frameHeight: FRAME_SIZE,
        });
      }

      // 注册动画
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNumbers(sheetKey, {
            start: 0,
            end: data.frameCount - 1,
          }),
          frameRate: ANIM_FRAME_RATE[state],
          repeat: -1,
          yoyo: state === 'idle' || state === 'sleep',
        });
      }
    });
  }

  private _buildSprite(type: PetType) {
    const cx = this.scale.width  / 2;
    const cy = this.scale.height / 2;
    const sheetKey = this._sheetKey(type, 'idle');

    this.petSprite = this.add.sprite(cx, cy, sheetKey, 0);
    this.petSprite.setInteractive({ cursor: 'pointer' });
    this.petSprite.on('pointerdown', () => this.onClickPet?.());

    this._playAnim(type, this.currentAnimState);
  }

  private _switchPet(type: PetType) {
    this.currentPetType = type;

    // 如果尚未加载过该宠物，需要先 preload 再 create
    if (!FRAME_DATA_URLS.has(`${type}_idle`)) {
      ensureFrameDataURLs(type);
      // 动态加载图片到 Phaser cache
      const loaders: Promise<void>[] = ALL_STATES.map((state) =>
        new Promise<void>((resolve) => {
          const imgKey = `${type}_${state}`;
          const data = FRAME_DATA_URLS.get(imgKey)!;
          if (this.textures.exists(imgKey)) { resolve(); return; }
          const img = new Image();
          img.onload = () => {
            if (!this.textures.exists(imgKey)) {
              this.textures.addImage(imgKey, img);
            }
            resolve();
          };
          img.src = data.url;
        })
      );
      Promise.all(loaders).then(() => {
        this._registerSpriteSheetsAndAnims(type);
        this.petSprite?.setTexture(this._sheetKey(type, 'idle'), 0);
        this._playAnim(type, this.currentAnimState);
      });
    } else {
      this._registerSpriteSheetsAndAnims(type);
      this.petSprite?.setTexture(this._sheetKey(type, 'idle'), 0);
      this._playAnim(type, this.currentAnimState);
    }
  }

  private _playAnim(type: PetType, state: AnimationState) {
    if (!this.petSprite) return;
    const animKey = this._animKey(type, state);
    if (this.anims.exists(animKey)) {
      this.petSprite.play(animKey, true);
    }
  }
}
