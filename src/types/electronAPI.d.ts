/**
 * electronAPI.d.ts
 * Type definitions for Electron IPC bridge exposed via preload.ts
 * Enables type-safe communication between renderer and main process
 */

import { ReminderType } from './reminder';
import { PetType } from './pet';
import { ReminderSettings } from '../store/usePetStore';

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export interface ElectronAPI {
  // ─── Event Listeners (Main → Renderer) ─────────────────────
  
  /**
   * Listen for pet type changes from main process
   * @param callback Called when main process notifies of pet change
   */
  onChangePet: (callback: (type: PetType) => void) => void;

  /**
   * Listen for reminder updates from main process
   * @param callback Called when main process updates reminder settings
   */
  onUpdateReminders: (callback: (settings: ReminderSettings) => void) => void;

  /**
   * Listen for reminder trigger events from main process
   * @param callback Called when a reminder is triggered
   */
  onTriggerReminder: (callback: (type: ReminderType) => void) => void;

  // ─── Event Senders (Renderer → Main) ────────────────────────

  /**
   * Show context menu at cursor position
   */
  showContextMenu: () => void;

  /**
   * Request main process to change active pet type
   * @param type The new pet type to switch to
   */
  changePet: (type: PetType) => void;

  /**
   * Request main process to update reminder settings
   * @param settings New reminder settings for all types
   */
  updateReminders: (settings: ReminderSettings) => void;

  /**
   * Test a specific reminder by triggering it immediately
   * @param type The reminder type to test
   */
  testReminder: (type: ReminderType) => void;

  // ─── Settings Management ──────────────────────────────────────

  /**
   * Retrieve all saved settings from electron-store
   * @returns Promise resolving to saved settings object
   */
  getSettings: () => Promise<{
    currentPet?: PetType;
    reminders?: ReminderSettings;
    windowX?: number;
    windowY?: number;
  }>;

  /**
   * Save settings to electron-store (only called from settings window)
   * @param settings Object containing settings to persist
   */
  saveSettings: (settings: {
    currentPet: PetType;
    reminders: ReminderSettings;
  }) => Promise<void>;

  // ─── Cleanup ──────────────────────────────────────────────────

  /**
   * Remove all IPC listeners (called on app close or component unmount)
   */
  removeAllListeners: () => void;
}

export {};
