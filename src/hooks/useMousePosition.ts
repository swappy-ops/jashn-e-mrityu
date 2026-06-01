'use client';

import { useEffect, useCallback, useRef } from 'react';
import { mouseRef, useMouseStore } from '@/lib/mouse-store';

export function useMousePosition() {
  const setActive = useMouseStore((s) => s.setActive);
  const activeRef = useRef(false);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseRef.x = e.clientX;
    mouseRef.y = e.clientY;
    if (!activeRef.current) {
      activeRef.current = true;
      mouseRef.isActive = true;
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    activeRef.current = true;
    mouseRef.isActive = true;
    setActive(true);
  }, [setActive]);

  const handleMouseLeave = useCallback(() => {
    activeRef.current = false;
    mouseRef.isActive = false;
    setActive(false);
  }, [setActive]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseMove, handleMouseEnter, handleMouseLeave]);
}
