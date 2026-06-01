'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

interface UseInactivityOptions {
  threshold: number;
  onInactive: () => void;
  onActive: () => void;
}

export function useInactivity({
  threshold = 25000,
  onInactive,
  onActive,
}: UseInactivityOptions) {
  const [isInactive, setIsInactive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isInactive) {
      setIsInactive(false);
      onActive();
    }
    timerRef.current = setTimeout(() => {
      setIsInactive(true);
      onInactive();
    }, threshold);
  }, [threshold, onInactive, onActive, isInactive]);

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((event) => window.addEventListener(event, resetTimer));
    // Start timer on mount without triggering state change
    timerRef.current = setTimeout(() => {
      setIsInactive(true);
      onInactive();
    }, threshold);
    return () => {
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resetTimer, threshold, onInactive]);

  return isInactive;
}
