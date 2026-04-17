/**
 * petArtist.ts
 * 程序化绘制宠物帧，生成 HTMLCanvasElement 数组，供 Phaser 作为精灵帧使用。
 * 每种宠物 × 每种动画状态 生成若干帧。
 */

import { PetType } from '../types/pet';

export const FRAME_SIZE = 128; // 每帧尺寸（px）

interface DrawCtx {
  ctx: CanvasRenderingContext2D;
  cx: number; // 中心 x
  cy: number; // 中心 y
  r: number;  // 基础半径
}

// ─── 颜色 ────────────────────────────────────────────────────
const COLORS: Record<PetType, { body: string; ear: string; earInner: string; nose: string }> = {
  cat:    { body: '#FFA94D', ear: '#FFA94D', earInner: '#FFCBA4', nose: '#FFB6C1' },
  dog:    { body: '#D2844A', ear: '#A05A2C', earInner: '#C07840', nose: '#444' },
  rabbit: { body: '#F0DADA', ear: '#F0DADA', earInner: '#F4ACAC', nose: '#FFB6C1' },
};

// ─── 工具 ────────────────────────────────────────────────────
function makeCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = FRAME_SIZE;
  c.height = FRAME_SIZE;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function clearCanvas(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, FRAME_SIZE, FRAME_SIZE);
}

// ─── 核心绘制：画宠物主体 ─────────────────────────────────────
function drawPetBase(
  d: DrawCtx,
  type: PetType,
  opts: { squint?: boolean; zzzAlpha?: number; blushAlpha?: number; mouthOpen?: boolean } = {}
) {
  const { ctx, cx, cy, r } = d;
  const col = COLORS[type];
  const { squint = false, zzzAlpha = 0, blushAlpha = 0.45, mouthOpen = false } = opts;

  // === 耳朵 ===
  if (type === 'cat') {
    // 三角耳
    ctx.fillStyle = col.ear;
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * r * 0.28, cy - r * 0.55);
      ctx.lineTo(cx + side * r * 0.55, cy - r * 0.95);
      ctx.lineTo(cx + side * r * 0.65, cy - r * 0.45);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // 内耳
      ctx.fillStyle = col.earInner;
      ctx.beginPath();
      ctx.moveTo(cx + side * r * 0.35, cy - r * 0.58);
      ctx.lineTo(cx + side * r * 0.53, cy - r * 0.88);
      ctx.lineTo(cx + side * r * 0.6,  cy - r * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col.ear;
    }
  } else if (type === 'rabbit') {
    // 长椭圆耳
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + side * r * 0.3, cy - r * 0.6);
      ctx.rotate(side * 0.18);
      ctx.scale(1, 2.5);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = col.ear;
      ctx.fill();
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 1.5 / 2.5;
      ctx.stroke();
      // 内耳
      ctx.scale(0.5, 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = col.earInner;
      ctx.fill();
      ctx.restore();
    }
  } else {
    // 狗：下垂椭圆耳
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + side * r * 0.75, cy - r * 0.1);
      ctx.scale(0.6, 1.3);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = col.ear;
      ctx.fill();
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 2 / 1.3;
      ctx.stroke();
      ctx.restore();
    }
  }

  // === 身体（圆形） ===
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = col.body;
  ctx.fill();
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // === 眼睛 ===
  const eyeY = cy - r * 0.12;
  const eyeOff = r * 0.3;
  const eyeR = r * 0.14;

  if (squint) {
    // 睡眼：弧线
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * eyeOff, eyeY + eyeR * 0.5, eyeR, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    for (const side of [-1, 1]) {
      // 黑眼珠
      ctx.beginPath();
      ctx.arc(cx + side * eyeOff, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fillStyle = '#222';
      ctx.fill();
      // 高光
      ctx.beginPath();
      ctx.arc(cx + side * eyeOff + eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
    }
  }

  // === 腮红 ===
  if (blushAlpha > 0) {
    ctx.globalAlpha = blushAlpha;
    ctx.fillStyle = '#FF8888';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * r * 0.52, cy + r * 0.15, r * 0.18, r * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // === 鼻子 ===
  const noseY = cy + r * 0.12;
  if (type === 'dog') {
    ctx.beginPath();
    ctx.ellipse(cx, noseY, r * 0.14, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#333';
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, noseY);
    ctx.lineTo(cx - r * 0.1, noseY + r * 0.14);
    ctx.lineTo(cx + r * 0.1, noseY + r * 0.14);
    ctx.closePath();
    ctx.fillStyle = col.nose;
    ctx.fill();
  }

  // === 嘴巴 ===
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (mouthOpen) {
    ctx.arc(cx, cy + r * 0.3, r * 0.15, 0, Math.PI);
    ctx.fillStyle = '#C05050';
    ctx.fill();
  } else {
    ctx.moveTo(cx - r * 0.13, cy + r * 0.3);
    ctx.quadraticCurveTo(cx, cy + r * 0.42, cx + r * 0.13, cy + r * 0.3);
  }
  ctx.stroke();

  // === 猫胡须 ===
  if (type === 'cat') {
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 1.5;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const wx = cx + side * r * 0.35;
        const wy = cy + r * 0.1 + (i - 1) * r * 0.1;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + side * r * 0.38, wy + (i - 1) * r * 0.06);
        ctx.stroke();
      }
    }
  }

  // === ZZZ（睡眠帧） ===
  if (zzzAlpha > 0) {
    ctx.globalAlpha = zzzAlpha;
    ctx.fillStyle = '#6699CC';
    ctx.font = `bold ${r * 0.38}px sans-serif`;
    ctx.fillText('z', cx + r * 0.55, cy - r * 0.55);
    ctx.font = `bold ${r * 0.3}px sans-serif`;
    ctx.fillText('z', cx + r * 0.75, cy - r * 0.8);
    ctx.globalAlpha = 1;
  }
}

// ─── 生成单帧 ────────────────────────────────────────────────
function makeFrame(
  type: PetType,
  offsetY = 0,
  rotDeg = 0,
  scale = 1,
  drawOpts?: Parameters<typeof drawPetBase>[2]
): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas();
  clearCanvas(ctx);

  const cx = FRAME_SIZE / 2;
  const cy = FRAME_SIZE / 2 + offsetY;
  const r = (FRAME_SIZE * 0.36) * scale;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.translate(-cx, -cy);
  drawPetBase({ ctx, cx, cy, r }, type, drawOpts);
  ctx.restore();

  return canvas;
}

// ─── 公开接口 ────────────────────────────────────────────────
export interface PetFrames {
  idle:   HTMLCanvasElement[];
  happy:  HTMLCanvasElement[];
  sleep:  HTMLCanvasElement[];
  remind: HTMLCanvasElement[];
  walk:   HTMLCanvasElement[];
}

/**
 * 生成宠物所有动画帧
 */
export function generatePetFrames(type: PetType): PetFrames {
  return {
    // 待机：轻微浮动（4 帧）
    idle: [
      makeFrame(type, -2),
      makeFrame(type,  0),
      makeFrame(type,  2),
      makeFrame(type,  0),
    ],

    // 开心：跳跃+摇头（6 帧）
    happy: [
      makeFrame(type, -8, -8,  1.02, { blushAlpha: 0.7, mouthOpen: true }),
      makeFrame(type, -12, 0,  1.04, { blushAlpha: 0.8, mouthOpen: true }),
      makeFrame(type, -8,  8,  1.02, { blushAlpha: 0.7, mouthOpen: true }),
      makeFrame(type,  0,  0,  1.0,  { blushAlpha: 0.6, mouthOpen: true }),
      makeFrame(type,  4, -4,  0.98, { blushAlpha: 0.5 }),
      makeFrame(type,  0,  4,  1.0,  { blushAlpha: 0.4 }),
    ],

    // 睡觉（4 帧）：眯眼 + zzz 闪烁
    sleep: [
      makeFrame(type, 2, 0, 1.0,  { squint: true, zzzAlpha: 0,    blushAlpha: 0.2 }),
      makeFrame(type, 2, 0, 1.01, { squint: true, zzzAlpha: 0.5,  blushAlpha: 0.2 }),
      makeFrame(type, 2, 0, 1.0,  { squint: true, zzzAlpha: 0.9,  blushAlpha: 0.2 }),
      makeFrame(type, 2, 0, 1.01, { squint: true, zzzAlpha: 0.5,  blushAlpha: 0.2 }),
    ],

    // 提醒：弹跳（4 帧）
    remind: [
      makeFrame(type,  0, 0,  1.0,  { blushAlpha: 0.6 }),
      makeFrame(type, -10, 0, 1.05, { blushAlpha: 0.7, mouthOpen: true }),
      makeFrame(type,  0, 0,  1.0,  { blushAlpha: 0.6 }),
      makeFrame(type, -6, 0,  1.03, { blushAlpha: 0.65 }),
    ],

    // 行走：左右摇摆（4 帧）
    walk: [
      makeFrame(type,  0, -6, 1.0),
      makeFrame(type, -2,  0, 1.0),
      makeFrame(type,  0,  6, 1.0),
      makeFrame(type, -2,  0, 1.0),
    ],
  };
}
