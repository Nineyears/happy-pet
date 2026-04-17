/**
 * constants.ts
 * Centralized configuration for animation, reminders, and app settings
 * Replaces magic strings scattered throughout the codebase
 */

import { AnimationState } from '../types/pet';

// ─── Animation Configuration ──────────────────────────────────

/** Frame rates (fps) for each animation state */
export const ANIMATION_FRAME_RATES: Record<AnimationState, number> = {
  idle:   4,   // Subtle floating animation
  happy:  10,  // Energetic bouncing and head shaking
  sleep:  3,   // Slow eye blinking and zzz effect
  remind: 8,   // Alert jumping motion
  walk:   6,   // Side-to-side swaying
};

/** All animation states in order */
export const ANIMATION_STATES: AnimationState[] = ['idle', 'happy', 'sleep', 'remind', 'walk'];

/** Frame counts per animation (used for frame generation) */
export const ANIMATION_FRAME_COUNTS: Record<AnimationState, number> = {
  idle:   4,
  happy:  6,
  sleep:  4,
  remind: 4,
  walk:   4,
};

/** Yoyo animation states (plays forward then backward) */
export const ANIMATION_YOYO_STATES: AnimationState[] = ['idle', 'sleep'];

// ─── Game Configuration ───────────────────────────────────────

/** Target frames per second for the Phaser game instance */
export const GAME_TARGET_FPS = 15;

/** Use setTimeout instead of requestAnimationFrame (better for power efficiency) */
export const GAME_USE_FORCE_SET_TIMEOUT = true;

/** Disable audio for better performance */
export const GAME_DISABLE_AUDIO = true;

/** Disable Phaser banner for cleaner console */
export const GAME_DISABLE_BANNER = true;

/** Enable transparent background for floating window effect */
export const GAME_TRANSPARENT_BACKGROUND = 'transparent';

// ─── Reminder Configuration ───────────────────────────────────

/** Default reminder intervals in minutes */
export const REMINDER_DEFAULT_INTERVALS = {
  water: 30,   // Drink water every 30 minutes
  eye:   20,   // Eye rest every 20 minutes
  stand: 45,   // Stand up every 45 minutes
} as const;

/** Reminder message templates */
export const REMINDER_MESSAGES = {
  water: '💧 主人，该喝水啦！保持水分很重要哦~',
  eye:   '👀 让眼睛休息一下吧！看看远处~',
  stand: '🧘 坐太久啦！站起来活动一下~',
} as const;

/** Duration to show reminder animation (milliseconds) */
export const REMINDER_ANIMATION_DURATION = 2000;

/** Bubble message display duration before auto-hide (milliseconds) */
export const BUBBLE_DISPLAY_DURATION = 5000;

// ─── Reminder Trigger Configuration ───────────────────────────

/** Animation state to show when reminder is triggered */
export const REMINDER_ANIMATION_STATE: AnimationState = 'remind';

/** Animation state to return to after reminder (milliseconds) */
export const REMINDER_RETURN_TO_IDLE_AFTER = 2000;

/** Idle animation state */
export const IDLE_ANIMATION_STATE: AnimationState = 'idle';

// ─── UI/UX Configuration ─────────────────────────────────────

/** Message bubble fade-in/out animation duration */
export const MESSAGE_BUBBLE_TRANSITION_DURATION_MS = 300;

/** Message bubble translation distance for entrance animation (pixels) */
export const MESSAGE_BUBBLE_SLIDE_DISTANCE_PX = 20;

// ─── Time Format Options for Settings UI ──────────────────────

export const TIME_INTERVAL_OPTIONS = [
  { value: 1,   label: '1 分钟' },
  { value: 5,   label: '5 分钟' },
  { value: 10,  label: '10 分钟' },
  { value: 15,  label: '15 分钟' },
  { value: 20,  label: '20 分钟' },
  { value: 30,  label: '30 分钟' },
  { value: 45,  label: '45 分钟' },
  { value: 60,  label: '1 小时' },
  { value: 90,  label: '1.5 小时' },
  { value: 120, label: '2 小时' },
  { value: 180, label: '3 小时' },
  { value: 240, label: '4 小时' },
  { value: 360, label: '6 小时' },
  { value: 480, label: '8 小时' },
  { value: 720, label: '12 小时' },
] as const;

// ─── Weather Configuration ────────────────────────────────────

/** Weather API update interval (milliseconds) */
export const WEATHER_UPDATE_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes

/** Weather API request timeout (milliseconds) */
export const WEATHER_REQUEST_TIMEOUT_MS = 5000; // 5 seconds

/** Loading/fallback weather text */
export const WEATHER_LOADING_TEXT = '获取天气中...';

/** Error fallback text when weather API unavailable */
export const WEATHER_FALLBACK_TEXT = '☀️ 天气获取失败';

// ─── Window Configuration (Electron) ──────────────────────────

/** Main window width (pixels) */
export const WINDOW_WIDTH = 128;

/** Main window height (pixels) */
export const WINDOW_HEIGHT = 198;

/** Settings window width (pixels) */
export const SETTINGS_WINDOW_WIDTH = 420;

/** Settings window height (pixels) */
export const SETTINGS_WINDOW_HEIGHT = 540;

// ─── Export configuration as frozen objects for runtime safety ──

export const CONFIG = Object.freeze({
  animation: Object.freeze({
    frameRates: ANIMATION_FRAME_RATES,
    states: ANIMATION_STATES,
    frameCounts: ANIMATION_FRAME_COUNTS,
    yoyoStates: ANIMATION_YOYO_STATES,
  }),
  game: Object.freeze({
    targetFps: GAME_TARGET_FPS,
    forceSetTimeout: GAME_USE_FORCE_SET_TIMEOUT,
    disableAudio: GAME_DISABLE_AUDIO,
    disableBanner: GAME_DISABLE_BANNER,
    transparentBackground: GAME_TRANSPARENT_BACKGROUND,
  }),
  reminder: Object.freeze({
    defaultIntervals: REMINDER_DEFAULT_INTERVALS,
    messages: REMINDER_MESSAGES,
    animationDuration: REMINDER_ANIMATION_DURATION,
    animationState: REMINDER_ANIMATION_STATE,
    returnToIdleAfter: REMINDER_RETURN_TO_IDLE_AFTER,
  }),
  bubble: Object.freeze({
    displayDuration: BUBBLE_DISPLAY_DURATION,
    transitionDuration: MESSAGE_BUBBLE_TRANSITION_DURATION_MS,
    slideDistance: MESSAGE_BUBBLE_SLIDE_DISTANCE_PX,
  }),
  weather: Object.freeze({
    updateInterval: WEATHER_UPDATE_INTERVAL_MS,
    requestTimeout: WEATHER_REQUEST_TIMEOUT_MS,
    loadingText: WEATHER_LOADING_TEXT,
    fallbackText: WEATHER_FALLBACK_TEXT,
  }),
  window: Object.freeze({
    mainWidth: WINDOW_WIDTH,
    mainHeight: WINDOW_HEIGHT,
    settingsWidth: SETTINGS_WINDOW_WIDTH,
    settingsHeight: SETTINGS_WINDOW_HEIGHT,
  }),
});
