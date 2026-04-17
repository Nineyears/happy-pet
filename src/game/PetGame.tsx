/**
 * PetGame.tsx
 * 将 Phaser 4 游戏实例挂载到 React 组件中。
 * 负责：创建/销毁 Phaser 实例、桥接 Zustand store → PetScene。
 */

import { useEffect, useRef } from 'react';
import { Game, CANVAS } from 'phaser';
import { PetScene } from './PetScene';
import { usePetStore } from '../store/usePetStore';
import { FRAME_SIZE } from './petArtist';

const GAME_W = FRAME_SIZE;
const GAME_H = FRAME_SIZE;

interface PetGameProps {
  onPetClick?: () => void;
}

export function PetGame({ onPetClick }: PetGameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const sceneRef = useRef<PetScene | null>(null);

  const petType = usePetStore((s) => s.petType);
  const animState = usePetStore((s) => s.animState);

  // ─── 初始化 Phaser ──────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const scene = new PetScene();
    scene.onClickPet = onPetClick;
    sceneRef.current = scene;

    gameRef.current = new Game({
      type: CANVAS,
      width: GAME_W,
      height: GAME_H,
      backgroundColor: 'transparent', // 透明背景
      transparent: true,
      parent: containerRef.current,
      scene,
      audio: { noAudio: true },
      banner: false,
      fps: { target: 15, forceSetTimeOut: true }, // 省电
    });

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, [onPetClick]);

  // ─── 同步宠物类型 ───────────────────────────────────────────
  useEffect(() => {
    sceneRef.current?.setPetType(petType);
  }, [petType]);

  // ─── 同步动画状态 ───────────────────────────────────────────
  useEffect(() => {
    sceneRef.current?.setAnimState(animState);
  }, [animState]);

  return (
    <div
      ref={containerRef}
      style={{ width: GAME_W, height: GAME_H, cursor: 'pointer' }}
    />
  );
}

export default PetGame;
