/// <reference types="vite/client" />

interface ElectronAPI {
  moveWindow: (deltaX: number, deltaY: number) => void
  getWindowPosition: () => Promise<[number, number]>
  setWindowPosition: (x: number, y: number) => void
  onChangePet: (callback: (petType: string) => void) => void
  onOpenSettings: (callback: () => void) => void
  removeAllListeners: (channel: string) => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
