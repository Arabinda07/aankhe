import type React from "react";
import { useCallback, useRef } from "react";

interface SwipeBackOptions {
  enabled: boolean;
  onBack: () => void;
}

interface SwipeState {
  id: number;
  startX: number;
  startY: number;
  startedAt: number;
}

export function useSwipeBack({ enabled, onBack }: SwipeBackOptions) {
  const swipe = useRef<SwipeState | null>(null);

  const onPointerDown = useCallback((event: React.PointerEvent<HTMLElement>) => {
    if (!enabled || event.pointerType === "mouse" || event.clientX <= 24 || event.clientX > 56 ||
      (event.target instanceof Element && event.target.closest("input,textarea,button,label,summary,a,[role=radio]"))) return;

    swipe.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startedAt: performance.now(),
    };
  }, [enabled]);

  const finishSwipe = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const current = swipe.current;
    if (!current || current.id !== event.pointerId) return;

    const deltaX = event.clientX - current.startX;
    const deltaY = Math.abs(event.clientY - current.startY);
    const elapsedSeconds = Math.max((performance.now() - current.startedAt) / 1000, 0.01);
    const velocity = deltaX / elapsedSeconds;
    swipe.current = null;

    if (enabled && deltaX > 80 && deltaY < 80 && velocity > 300) {
      onBack();
    }
  }, [enabled, onBack]);

  return {
    onPointerCancel: () => { swipe.current = null; },
    onPointerUp: finishSwipe,
    onPointerDown,
  };
}
