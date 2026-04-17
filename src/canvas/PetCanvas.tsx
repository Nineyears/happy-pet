import { useEffect, useRef, useCallback } from 'react';
import { Application, Container, Graphics } from 'pixi.js';
import { PetType, AnimationState, PET_CONFIGS } from '../types/pet';

interface PetCanvasProps {
  petType: PetType;
  size?: number;
  onPetClick?: () => void;
}

export function PetCanvas({ 
  petType, 
  size = 120,
  onPetClick,
}: PetCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const petContainerRef = useRef<Container | null>(null);
  const animationStateRef = useRef<AnimationState>('idle');
  const frameRef = useRef(0);
  const initializedRef = useRef(false);
  const baseYRef = useRef(0);

  // 绘制宠物
  const drawPet = useCallback((container: Container, type: PetType, petSize: number) => {
    const config = PET_CONFIGS[type];
    const bodySize = petSize * 0.7;

    // 先画耳朵
    if (type === 'cat') {
      const leftEar = new Graphics();
      leftEar.moveTo(-bodySize * 0.35, -bodySize * 0.3);
      leftEar.lineTo(-bodySize * 0.25, -bodySize * 0.55);
      leftEar.lineTo(-bodySize * 0.1, -bodySize * 0.35);
      leftEar.closePath();
      leftEar.fill(config.color);
      leftEar.stroke({ width: 2, color: 0x333333 });
      container.addChild(leftEar);

      const rightEar = new Graphics();
      rightEar.moveTo(bodySize * 0.35, -bodySize * 0.3);
      rightEar.lineTo(bodySize * 0.25, -bodySize * 0.55);
      rightEar.lineTo(bodySize * 0.1, -bodySize * 0.35);
      rightEar.closePath();
      rightEar.fill(config.color);
      rightEar.stroke({ width: 2, color: 0x333333 });
      container.addChild(rightEar);
    } else if (type === 'rabbit') {
      const leftEar = new Graphics();
      leftEar.ellipse(-bodySize * 0.2, -bodySize * 0.5, bodySize * 0.1, bodySize * 0.3);
      leftEar.fill(config.color);
      leftEar.stroke({ width: 2, color: 0x333333 });
      container.addChild(leftEar);

      const leftEarInner = new Graphics();
      leftEarInner.ellipse(-bodySize * 0.2, -bodySize * 0.5, bodySize * 0.05, bodySize * 0.2);
      leftEarInner.fill(0xFFB6C1);
      container.addChild(leftEarInner);

      const rightEar = new Graphics();
      rightEar.ellipse(bodySize * 0.2, -bodySize * 0.5, bodySize * 0.1, bodySize * 0.3);
      rightEar.fill(config.color);
      rightEar.stroke({ width: 2, color: 0x333333 });
      container.addChild(rightEar);

      const rightEarInner = new Graphics();
      rightEarInner.ellipse(bodySize * 0.2, -bodySize * 0.5, bodySize * 0.05, bodySize * 0.2);
      rightEarInner.fill(0xFFB6C1);
      container.addChild(rightEarInner);
    } else if (type === 'dog') {
      const leftEar = new Graphics();
      leftEar.ellipse(-bodySize * 0.35, 0, bodySize * 0.12, bodySize * 0.25);
      leftEar.fill(0x8B4513);
      leftEar.stroke({ width: 2, color: 0x333333 });
      container.addChild(leftEar);

      const rightEar = new Graphics();
      rightEar.ellipse(bodySize * 0.35, 0, bodySize * 0.12, bodySize * 0.25);
      rightEar.fill(0x8B4513);
      rightEar.stroke({ width: 2, color: 0x333333 });
      container.addChild(rightEar);
    }

    // 身体
    const body = new Graphics();
    body.circle(0, 0, bodySize / 2);
    body.fill(config.color);
    body.stroke({ width: 3, color: 0x333333 });
    container.addChild(body);

    // 眼睛
    const eyeOffset = bodySize * 0.15;
    const eyeSize = bodySize * 0.12;
    
    const leftEye = new Graphics();
    leftEye.circle(-eyeOffset, -bodySize * 0.1, eyeSize);
    leftEye.fill(0x000000);
    container.addChild(leftEye);

    const rightEye = new Graphics();
    rightEye.circle(eyeOffset, -bodySize * 0.1, eyeSize);
    rightEye.fill(0x000000);
    container.addChild(rightEye);

    // 高光
    const leftHighlight = new Graphics();
    leftHighlight.circle(-eyeOffset + 2, -bodySize * 0.1 - 2, eyeSize * 0.3);
    leftHighlight.fill(0xFFFFFF);
    container.addChild(leftHighlight);

    const rightHighlight = new Graphics();
    rightHighlight.circle(eyeOffset + 2, -bodySize * 0.1 - 2, eyeSize * 0.3);
    rightHighlight.fill(0xFFFFFF);
    container.addChild(rightHighlight);

    // 腮红
    const leftBlush = new Graphics();
    leftBlush.circle(-bodySize * 0.3, bodySize * 0.1, bodySize * 0.08);
    leftBlush.fill({ color: 0xFF6B6B, alpha: 0.5 });
    container.addChild(leftBlush);

    const rightBlush = new Graphics();
    rightBlush.circle(bodySize * 0.3, bodySize * 0.1, bodySize * 0.08);
    rightBlush.fill({ color: 0xFF6B6B, alpha: 0.5 });
    container.addChild(rightBlush);

    // 鼻子
    if (type === 'dog') {
      const nose = new Graphics();
      nose.circle(0, bodySize * 0.05, bodySize * 0.08);
      nose.fill(0x333333);
      container.addChild(nose);
    } else {
      const nose = new Graphics();
      nose.moveTo(0, bodySize * 0.05);
      nose.lineTo(-bodySize * 0.04, bodySize * 0.12);
      nose.lineTo(bodySize * 0.04, bodySize * 0.12);
      nose.closePath();
      nose.fill(0xFFB6C1);
      container.addChild(nose);
    }

    // 嘴巴
    const mouth = new Graphics();
    mouth.moveTo(-bodySize * 0.08, bodySize * 0.18);
    mouth.quadraticCurveTo(0, bodySize * 0.28, bodySize * 0.08, bodySize * 0.18);
    mouth.stroke({ width: 2, color: 0x333333 });
    container.addChild(mouth);

    // 猫胡须
    if (type === 'cat') {
      for (let i = -1; i <= 1; i += 2) {
        for (let j = 0; j < 3; j++) {
          const whisker = new Graphics();
          const startX = i * bodySize * 0.25;
          const startY = bodySize * 0.1 + (j - 1) * bodySize * 0.06;
          whisker.moveTo(startX, startY);
          whisker.lineTo(startX + i * bodySize * 0.2, startY + (j - 1) * bodySize * 0.04);
          whisker.stroke({ width: 1.5, color: 0x333333 });
          container.addChild(whisker);
        }
      }
    }
  }, []);

  // 动画函数 - 不触发 React 更新
  const animatePet = useCallback((container: Container, frame: number) => {
    const state = animationStateRef.current;
    const baseY = baseYRef.current;
    
    // 重置
    container.rotation = 0;
    container.scale.set(1);

    switch (state) {
      case 'idle':
        container.y = baseY + Math.sin(frame * 0.05) * 2;
        break;
      case 'happy':
        container.y = baseY + Math.sin(frame * 0.2) * 5;
        container.rotation = Math.sin(frame * 0.15) * 0.15;
        break;
      case 'sleep':
        container.y = baseY;
        container.scale.set(1 + Math.sin(frame * 0.02) * 0.03);
        break;
      case 'remind':
        container.y = baseY - Math.abs(Math.sin(frame * 0.15)) * 8;
        break;
      default:
        container.y = baseY;
    }
  }, []);

  // 初始化 PixiJS
  useEffect(() => {
    if (!containerRef.current || initializedRef.current) return;
    initializedRef.current = true;

    const app = new Application();
    
    const initApp = async () => {
      await app.init({
        width: size,
        height: size,
        backgroundAlpha: 0,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (!containerRef.current) {
        app.destroy(true);
        return;
      }

      // 清理已存在的 canvas
      while (containerRef.current.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
      }

      if (app.canvas) {
        containerRef.current.appendChild(app.canvas);
        appRef.current = app;

        const petContainer = new Container();
        petContainer.x = size / 2;
        petContainer.y = size / 2;
        baseYRef.current = size / 2;
        app.stage.addChild(petContainer);
        petContainerRef.current = petContainer;

        drawPet(petContainer, petType, size);

        // 动画循环 - 只操作 PixiJS，不触发 React 更新
        app.ticker.add(() => {
          frameRef.current++;
          if (petContainerRef.current) {
            animatePet(petContainerRef.current, frameRef.current);
          }
        });
      }
    };

    initApp();

    return () => {
      initializedRef.current = false;
      if (appRef.current) {
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
    };
  }, [size, petType, drawPet, animatePet]);

  // 更新宠物类型
  useEffect(() => {
    if (petContainerRef.current && appRef.current && initializedRef.current) {
      petContainerRef.current.removeChildren();
      drawPet(petContainerRef.current, petType, size);
    }
  }, [petType, size, drawPet]);

  // 点击触发开心动画
  const handleClick = useCallback(() => {
    animationStateRef.current = 'happy';
    onPetClick?.();
    setTimeout(() => {
      animationStateRef.current = 'idle';
    }, 2000);
  }, [onPetClick]);

  return (
    <div 
      ref={containerRef}
      onClick={handleClick}
      style={{ 
        width: size, 
        height: size,
        cursor: 'pointer',
      }}
    />
  );
}

export default PetCanvas;
