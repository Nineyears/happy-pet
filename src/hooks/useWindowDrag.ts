/**
 * useWindowDrag.ts
 * 鼠标拖拽移动 Electron 透明窗口。
 * 返回 onMouseDown 处理器挂载到根容器。
 */

import { useCallback, useRef } from 'react';

export function useWindowDrag() {
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    // 右键不处理
    if (e.button !== 0) return;

    isDragging.current = false;
    dragStart.current = { x: e.screenX, y: e.screenY };

    const onMove = (ev: MouseEvent) => {
      const dx = ev.screenX - dragStart.current.x;
      const dy = ev.screenY - dragStart.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        isDragging.current = true;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).electronAPI?.moveWindow(dx, dy);
        dragStart.current = { x: ev.screenX, y: ev.screenY };
      }
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      // 短暂延迟，避免释放后触发 click
      setTimeout(() => { isDragging.current = false; }, 60);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  return { onMouseDown, isDragging };
}
